import deepEqual from "fast-deep-equal";
import { useEffect } from "react";
import { immer } from "zustand/middleware/immer";
import { createWithEqualityFn } from "zustand/traditional";

import { messageReceivedSound } from "lib/audio.lib";

import { GameType } from "repositories/game.repository";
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
    /** The card's copy, burned when the log has not loaded the roll. */
    roll?: IGameLog,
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
            // Every read counts again, since entries may have come and gone.
            let countAgain = replaceState;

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
                } else if (log.uid !== uid) {
                  // No read follows an entry the filter hides, so it is
                  // counted now.
                  countAgain = true;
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
              // A deleted entry may have been counted, shown or not.
              if (deletedLogIds.length > 0) {
                countAgain = true;
              }
            }

            playSoundForNewMessages(
              uid,
              Object.values(addedLogs),
              state.lastViewedLogsDate,
              state.lastLoadedLogsDate,
              state.playSoundOnLog,
            );
            if (countAgain) {
              countUnreadEntries(state.lastViewedLogsDate);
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
        { ids: () => getRollCardIds(gameId), onLogs: refreshRollCards },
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
      // The listener reads again only when the filter shown changes.
      const shown = getShownGameLogFilter(
        getState().filters[gameId],
        useGameStore.getState().game?.gameType,
      );
      if (shown === filter) return;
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
    burnMomentumOnLog: (logId, momentum, newResult, roll) => {
      // The loaded row is the saved roll. A filter may leave it unloaded,
      // and the card's copy is kept current from the same row.
      const existingLog = getState().logs[logId] ?? roll;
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
      });
      countUnreadEntries(date);
    },
    updateLastSeenLogDate: (gameId, userId) => {
      // A count still on its way counts from the look this one replaces.
      dropUnreadCountsInFlight();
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
      // A count asked for before the reset belongs to the visit that ended.
      dropUnreadCountsInFlight();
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

const gameLogFilters: GameLogFilter[] = ["all", "chat", "mine"];
// Everything in a solo game is the player's own, so Mine would show All.
const soloGameLogFilters: GameLogFilter[] = ["all", "chat"];

function getGameLogFilterChoices(
  gameType: GameType | undefined,
): GameLogFilter[] {
  return gameType === GameType.Solo ? soloGameLogFilters : gameLogFilters;
}

// The stored choice while the game offers it, and otherwise All.
function getShownGameLogFilter(
  stored: GameLogFilter | undefined,
  gameType: GameType | undefined,
): GameLogFilter {
  const chosen = stored ?? "all";
  return getGameLogFilterChoices(gameType).includes(chosen) ? chosen : "all";
}

/** The filters the game offers, in the order they show. */
export function useGameLogFilterChoices(): GameLogFilter[] {
  return getGameLogFilterChoices(useGameStore((state) => state.game?.gameType));
}

/**
 * The game's chosen filter on this device: All until the person switches,
 * or while the game does not offer the choice, as a solo game has no Mine.
 */
export function useGameLogFilter(gameId: string | undefined): GameLogFilter {
  const gameType = useGameStore((state) => state.game?.gameType);
  const chosen = useGameLogStore(
    (state) => (gameId ? state.filters[gameId] : undefined) ?? "all",
  );
  return getShownGameLogFilter(chosen, gameType);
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

// The log ids of the recent roll cards from this game. A filter may leave
// their rows out of the log's reads, so the listener reads them again and
// `refreshRollCards` shows what it read.
function getRollCardIds(gameId: string): string[] {
  return useAppState
    .getState()
    .visibleRolls.flatMap(({ id, roll }) =>
      id && roll.gameId === gameId ? [id] : [],
    );
}

function refreshRollCards(logs: Record<string, IGameLog>) {
  Object.entries(logs).forEach(([id, log]) => {
    if (log.logType === LogType.ROLL) {
      useAppState.getState().updateRollIfPresent(id, log);
    }
  });
}

// Plays the message sound when one of the logs just read is a message from
// someone else, new since the last look and since the last read, whether
// the filter shows it or not.
function playSoundForNewMessages(
  uid: string | undefined,
  logs: IGameLog[],
  lastViewedLogsDate: Date | null,
  lastLoadedLogsDate: Date | null,
  isNotificationSoundEnabled: boolean,
) {
  let shouldPlayNotification = false;

  logs.forEach((log) => {
    if (
      uid &&
      uid !== log.uid &&
      (!lastViewedLogsDate || log.timestamp > lastViewedLogsDate) &&
      log.logType === LogType.MESSAGE &&
      (!lastLoadedLogsDate || log.timestamp > lastLoadedLogsDate)
    ) {
      shouldPlayNotification = true;
    }
  });

  if (shouldPlayNotification && isNotificationSoundEnabled) {
    messageReceivedSound.play().catch(() => {});
  }
}

// Each count asked for, so that only the newest answer is shown.
let latestUnreadCount = 0;

// Leaves every count still on its way unused.
function dropUnreadCountsInFlight() {
  latestUnreadCount += 1;
}

// The unread count covers other people's entries since this person last
// looked at the log, whichever filter it shows, so it is counted by the
// database rather than from the rows the filter loaded. Nothing is asked
// while a log is open, which holds the count at 0, or in a solo game, which
// hides it. Until the game has loaded its type is unknown, so nothing is
// asked then either; the log's first read waits for the game and counts.
function countUnreadEntries(lastViewedLogsDate: Date | null) {
  const uid = useAuthStore.getState().uid;
  const { gameId, game, gamePermissions } = useGameStore.getState();
  if (
    !uid ||
    !gameId ||
    !game ||
    game.gameType === GameType.Solo ||
    useAppState.getState().openGameLogs.length > 0
  ) {
    return;
  }
  const thisCount = ++latestUnreadCount;
  GameLogService.countUnreadGameLogs(
    gameId,
    gamePermissions === GamePermission.Guide,
    uid,
    lastViewedLogsDate,
  )
    .then((count) => {
      // An answer for a game the person has left is dropped.
      if (
        thisCount === latestUnreadCount &&
        useGameStore.getState().gameId === gameId
      ) {
        useAppState.getState().setGameLogNotificationCount(count);
      }
    })
    .catch(() => {});
}
