import deepEqual from "fast-deep-equal";
import { useEffect } from "react";
import { immer } from "zustand/middleware/immer";
import { createWithEqualityFn } from "zustand/traditional";

import { messageReceivedSound } from "lib/audio.lib";

import { RollResult, RollType } from "repositories/shared.types";

import {
  GameLogFilter,
  GameLogService,
  IGameLog,
  LogType,
  isInGameLogFilter,
} from "services/gameLog.service";

import { useAppState } from "./appState.store";
import { useAuthStore } from "./auth.store";
import { GamePermission, useGameStore } from "./game.store";

const INITIAL_LOGS_TO_LOAD = 20;
const LOAD_MORE_AMOUNT = 20;

interface GameLogStoreState {
  logs: Record<string, IGameLog>;
  loading: boolean;
  error?: string;
  totalLogsToLoad: number;
  hasHitEndOfList: boolean;
  lastViewedLogsDate: Date | null;
  lastLoadedLogsDate: Date | null;
  playSoundOnLog: boolean;
  /** Each game's chosen filter on this device. A game not listed shows All. */
  filters: Record<string, GameLogFilter>;
  /**
   * The latest switch of filter, with how many entries its first read
   * found once that read lands.
   */
  filterSwitch: { filter: GameLogFilter; count?: number } | null;
}

interface GameLogStoreActions {
  getGameLog: (logId: string) => Promise<IGameLog>;
  listenToGameLogs: (
    gameId: string,
    isGuide: boolean,
    nLogs: number,
    filter: GameLogFilter,
  ) => () => void;
  setFilter: (gameId: string, filter: GameLogFilter) => void;
  /** Drops the last switch's count, once there is no log to read it. */
  forgetFilterSwitch: () => void;
  loadMoreLogsIfPresent: () => void;
  createLog: (logId: string, log: IGameLog) => Promise<string>;
  setGameLog: (logId: string, log: IGameLog) => Promise<string>;
  burnMomentumOnLog: (
    logId: string,
    momentum: number,
    newResult: RollResult,
  ) => Promise<string>;
  deleteLog: (logId: string) => Promise<void>;
  setLastViewedLogsDate: (lastViewedLogsDate: Date) => void;
  updateLastSeenLogDate: (gameId: string, userId: string) => Promise<void>;
  setPlaySoundOnLog: (playSoundOnLog: boolean) => void;
  reset: () => void;
}

const localStoragePlaySoundOnLogKey = "shouldPlaySoundOnLog";
const localStorageLastLoadedLogsDateKey = "lastLoadedLogsDate";

function getLastLoadedLogsDate(gameId: string): Date | null {
  const dates = localStorage.getItem(localStorageLastLoadedLogsDateKey);
  return dates ? JSON.parse(dates)[gameId] || null : null;
}

function setLastLoadedLogsDate(gameId: string, date: Date): void {
  const dates = localStorage.getItem(localStorageLastLoadedLogsDateKey);
  const newDates = dates ? JSON.parse(dates) : {};
  newDates[gameId] = date;
  localStorage.setItem(
    localStorageLastLoadedLogsDateKey,
    JSON.stringify(newDates),
  );
}

export const gameLogFiltersLocalStorageKey = "iron-link-game-log-filters";

function isGameLogFilter(value: unknown): value is GameLogFilter {
  return value === "all" || value === "chat" || value === "mine";
}

// Storage holds whatever an older build or a person put there, so only a
// game's known filter is kept.
function getStoredFilters(): Record<string, GameLogFilter> {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(gameLogFiltersLocalStorageKey) ?? "{}",
    );
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) {
      return {};
    }
    return Object.fromEntries(
      Object.entries(stored).filter(([, filter]) => isGameLogFilter(filter)),
    );
  } catch {
    return {};
  }
}

const defaultGameLogStoreState: GameLogStoreState = {
  logs: {},
  playSoundOnLog:
    localStorage.getItem(localStoragePlaySoundOnLogKey) === "true",
  totalLogsToLoad: INITIAL_LOGS_TO_LOAD,
  loading: true,
  hasHitEndOfList: false,
  lastViewedLogsDate: null,
  lastLoadedLogsDate: null,
  filters: {},
  filterSwitch: null,
};

export const useGameLogStore = createWithEqualityFn<
  GameLogStoreState & GameLogStoreActions
>()(
  immer((set, getState) => ({
    ...defaultGameLogStoreState,
    filters: getStoredFilters(),

    getGameLog: (logId) => {
      return GameLogService.getGameLogFromID(logId);
    },

    listenToGameLogs: (gameId, isGuide, nLogs, filter) => {
      set((store) => {
        store.lastLoadedLogsDate = getLastLoadedLogsDate(gameId);
      });
      const uid = useAuthStore.getState().uid;
      return GameLogService.listenToGameLogs(
        gameId,
        isGuide,
        nLogs,
        filter,
        uid,
        (addedLogs, changedLogs, deletedLogIds, replaceState) => {
          set((state) => {
            state.loading = false;
            state.error = undefined;

            if (replaceState) {
              state.logs = addedLogs;
              Object.entries(addedLogs).forEach(([id, log]) => {
                if (log.logType === LogType.ROLL) {
                  useAppState.getState().updateRollIfPresent(id, log);
                }
              });

              state.hasHitEndOfList = Object.keys(addedLogs).length < nLogs;
              if (
                state.filterSwitch?.filter === filter &&
                state.filterSwitch.count === undefined
              ) {
                state.filterSwitch.count = Object.keys(addedLogs).length;
              }
            } else {
              Object.entries(addedLogs).forEach(([id, log]) => {
                // An entry the filter hides stays out of the log, and its
                // roll card still shows the saved roll.
                if (isInGameLogFilter(log, filter, uid)) {
                  state.logs[id] = log;
                  state.totalLogsToLoad += 1;
                }
                if (log.logType === LogType.ROLL) {
                  useAppState.getState().updateRollIfPresent(id, log);
                }
              });
              Object.entries(changedLogs).forEach(([id, log]) => {
                if (state.logs[id]) {
                  state.logs[id] = log;
                  if (log.logType === LogType.ROLL) {
                    useAppState.getState().updateRollIfPresent(id, log);
                  }
                }
                if (log.logType === LogType.ROLL) {
                  useAppState.getState().updateRollIfPresent(id, log);
                }
              });
              deletedLogIds.forEach((id) => {
                // Deleted by anyone, from anywhere: its card goes too.
                useAppState.getState().removeRollIfPresent(id);
                if (state.logs[id]) {
                  state.totalLogsToLoad -= 1;
                  delete state.logs[id];
                }
              });
            }

            if (Object.keys(addedLogs).length > 0) {
              parseNotificationsAndUpdateUnread(
                useAuthStore.getState().uid,
                Object.values(state.logs),
                state.lastViewedLogsDate,
                state.lastLoadedLogsDate,
                state.playSoundOnLog,
              );
            }
            const lastLoadedLogsDate = new Date();
            state.lastLoadedLogsDate = lastLoadedLogsDate;
            setLastLoadedLogsDate(gameId, lastLoadedLogsDate);
          });
        },
        (error) => {
          set((state) => {
            state.loading = false;
            state.error = error.message;
          });
        },
      );
    },

    loadMoreLogsIfPresent: () => {
      const state = getState();

      const areLogsLoading = state.loading;
      const hasHitEndOfList = state.hasHitEndOfList;

      if (!hasHitEndOfList && !areLogsLoading) {
        set((store) => {
          store.loading = true;
          store.totalLogsToLoad += LOAD_MORE_AMOUNT;
        });
      }
    },
    setFilter: (gameId, filter) => {
      // The listener reads again only when the filter changes.
      if ((getState().filters[gameId] ?? "all") === filter) return;
      const filters = { ...getState().filters, [gameId]: filter };
      localStorage.setItem(
        gameLogFiltersLocalStorageKey,
        JSON.stringify(filters),
      );
      set((state) => {
        state.filters = filters;
        state.filterSwitch = { filter };
        // The list starts over at the filter's newest entries.
        state.logs = {};
        state.loading = true;
        state.hasHitEndOfList = false;
        state.totalLogsToLoad = INITIAL_LOGS_TO_LOAD;
      });
    },
    forgetFilterSwitch: () => {
      set((state) => {
        state.filterSwitch = null;
      });
    },
    createLog: (logId, log) => {
      return GameLogService.setGameLog(logId, log);
    },
    setGameLog: (logId, log) => {
      return GameLogService.setGameLog(logId, log);
    },
    burnMomentumOnLog: (logId, momentum, newResult) => {
      const existingLog = getState().logs[logId];
      if (
        existingLog &&
        existingLog.logType === LogType.ROLL &&
        existingLog.type === RollType.Stat
      ) {
        return GameLogService.setGameLog(logId, {
          ...existingLog,
          momentumBurned: momentum,
          result: newResult,
        });
      }
      return Promise.reject("Log not found or not a stat roll");
    },
    deleteLog: (logId) => {
      return GameLogService.deleteGameLog(logId).then(() => {
        useAppState.getState().removeRollIfPresent(logId);
      });
    },
    setLastViewedLogsDate: (date) => {
      set((state) => {
        state.lastViewedLogsDate = date;

        if (Object.keys(state.logs).length > 0) {
          parseNotificationsAndUpdateUnread(
            useAuthStore.getState().uid,
            Object.values(state.logs),
            state.lastViewedLogsDate,
            state.lastLoadedLogsDate,
            state.playSoundOnLog,
          );
        }
      });
    },
    updateLastSeenLogDate: (gameId, userId) => {
      return GameLogService.updateLastSeenLogDate(gameId, userId);
    },
    setPlaySoundOnLog: (playSoundOnLog) => {
      localStorage.setItem(
        localStoragePlaySoundOnLogKey,
        playSoundOnLog.toString(),
      );
      set((state) => ({ ...state, playSoundOnLog }));
    },
    reset: () => {
      set((state) => ({
        ...state,
        ...defaultGameLogStoreState,
        playSoundOnLog: state.playSoundOnLog,
        filters: state.filters,
      }));
    },
  })),
  deepEqual,
);

/** The game's chosen filter on this device: All until the person switches. */
export function useGameLogFilter(gameId: string | undefined): GameLogFilter {
  return useGameLogStore(
    (state) => (gameId ? state.filters[gameId] : undefined) ?? "all",
  );
}

export function useListenToGameLogs(gameId: string | undefined) {
  const listenToLogs = useGameLogStore((state) => state.listenToGameLogs);
  const reset = useGameLogStore((state) => state.reset);

  const isGameLoading = useGameStore((state) => state.loading);
  const isGuide = useGameStore(
    (state) => state.gamePermissions === GamePermission.Guide,
  );
  const totalLogsToLoad = useGameLogStore((state) => state.totalLogsToLoad);
  const filter = useGameLogFilter(gameId);

  useEffect(() => {
    if (gameId && !isGameLoading) {
      return listenToLogs(gameId, isGuide, totalLogsToLoad, filter);
    }
  }, [listenToLogs, isGameLoading, isGuide, gameId, totalLogsToLoad, filter]);

  useEffect(() => {
    return () => {
      reset();
    };
  }, [gameId, reset]);
}

function parseNotificationsAndUpdateUnread(
  uid: string | undefined,
  logs: IGameLog[],
  lastViewedLogsDate: Date | null,
  lastLoadedLogsDate: Date | null,
  isNotificationSoundEnabled: boolean,
) {
  let unreadCount = 0;
  let shouldPlayNotification = false;

  logs.forEach((log) => {
    if (
      uid &&
      uid !== log.uid &&
      (!lastViewedLogsDate || log.timestamp > lastViewedLogsDate)
    ) {
      unreadCount++;
      if (
        log.logType === LogType.MESSAGE &&
        (!lastLoadedLogsDate || log.timestamp > lastLoadedLogsDate)
      ) {
        shouldPlayNotification = true;
      }
    }
  });

  const appState = useAppState.getState();
  appState.setGameLogNotificationCount(unreadCount);

  if (shouldPlayNotification && isNotificationSoundEnabled) {
    messageReceivedSound.play().catch(() => {});
  }
}
