// Rolls, announcements, datasworn dialog, themes
import deepEqual from "fast-deep-equal";
import { useId, useLayoutEffect } from "react";
import { immer } from "zustand/middleware/immer";
import { createWithEqualityFn } from "zustand/traditional";

import { ColorScheme } from "repositories/shared.types";

import { IGameLogRoll } from "services/gameLog.service";

export type VisibleRoll = { id?: string; roll: IGameLogRoll };

export enum ReferenceTabs {
  Moves = "moves",
  Oracles = "oracles",
  GameLog = "game-log",
  SecondScreen = "second-screen",
}

interface AppStateState {
  announcement: string | null;
  // Goes up with every setAnnouncement call, so a message that repeats the last
  // one (the same oracle result twice) is still read out again.
  announcementId: number;
  dataswornDialogState: {
    isOpen: boolean;
    openId?: string;
    previousIds: string[];
  };

  visibleRolls: VisibleRoll[];
  // Places that can show the recent roll cards: the page, then each open
  // dialog. Only the last one shows them, since a modal dialog hides the
  // page from screen readers.
  rollCardHosts: string[];

  /**
   * The open page's theme (a character's or game's), or null to use the
   * person's app theme. Read the theme in effect with
   * `useEffectiveColorScheme`.
   */
  colorScheme: ColorScheme | null;

  currentReferenceTab: ReferenceTabs;
  gameLogNotificationCount: number;
  // An id for each Game Log that is open, from useGameLogOpen. The unread
  // count stays at 0 while there is any.
  openGameLogs: string[];
}

interface AppStateActions {
  setAnnouncement: (announcement: string) => void;

  openDataswornDialog: (id: string) => void;
  closeDataswornDialog: () => void;
  prevDataswornDialog: () => void;

  setColorScheme: (colorScheme: ColorScheme | null) => void;

  addRoll: (rollId: string | undefined, roll: IGameLogRoll) => void;
  updateRollIfPresent: (rollId: string, roll: IGameLogRoll) => void;
  /** Takes a deleted log's roll off the recent roll cards, if it is there. */
  removeRollIfPresent: (rollId: string) => void;
  clearRoll: (index: number) => void;
  clearAllRolls: () => void;
  addRollCardHost: (hostId: string, isPage?: boolean) => void;
  removeRollCardHost: (hostId: string) => void;
  setCurrentReferenceTab: (tab: ReferenceTabs) => void;
  setGameLogNotificationCount: (count: number) => void;
  addOpenGameLog: (logId: string) => void;
  removeOpenGameLog: (logId: string) => void;
  resetReference: () => void;
}

const defaultAppState: AppStateState = {
  announcement: null,
  announcementId: 0,
  dataswornDialogState: {
    isOpen: false,
    previousIds: [],
  },
  visibleRolls: [],
  rollCardHosts: [],
  colorScheme: null,
  currentReferenceTab: ReferenceTabs.Moves,
  gameLogNotificationCount: 0,
  openGameLogs: [],
};

export const useAppState = createWithEqualityFn<
  AppStateState & AppStateActions
>()(
  immer((set) => ({
    ...defaultAppState,

    setAnnouncement: (announcement) =>
      set((state) => {
        state.announcement = announcement;
        state.announcementId += 1;
      }),

    openDataswornDialog: (id) => {
      set((state) => {
        if (state.dataswornDialogState.isOpen) {
          state.dataswornDialogState.previousIds.push(
            state.dataswornDialogState.openId!,
          );
        } else {
          state.dataswornDialogState.previousIds = [];
        }
        state.dataswornDialogState.isOpen = true;
        state.dataswornDialogState.openId = id;
      });
    },
    closeDataswornDialog: () => {
      set((state) => {
        state.dataswornDialogState.isOpen = false;
      });
    },
    prevDataswornDialog: () => {
      set((state) => {
        if (state.dataswornDialogState.previousIds.length > 0) {
          const newOpenId = state.dataswornDialogState.previousIds.pop();
          state.dataswornDialogState.openId = newOpenId;
        }
      });
    },
    setColorScheme: (colorScheme) => {
      set((state) => {
        state.colorScheme = colorScheme;
      });
    },
    addRoll: (rollId, roll) => {
      set((state) => {
        state.visibleRolls.push({ id: rollId, roll });
        if (state.visibleRolls.length > 3) {
          state.visibleRolls.splice(0, 1);
        }
      });
    },
    clearRoll: (index) => {
      set((state) => {
        state.visibleRolls.splice(index, 1);
      });
    },
    clearAllRolls: () => {
      set((state) => {
        state.visibleRolls = [];
      });
    },
    addRollCardHost: (hostId, isPage) => {
      set((state) => {
        // The page goes under any dialog, even one that mounted first.
        if (isPage) {
          state.rollCardHosts.unshift(hostId);
        } else {
          state.rollCardHosts.push(hostId);
        }
      });
    },
    removeRollCardHost: (hostId) => {
      set((state) => {
        state.rollCardHosts = state.rollCardHosts.filter((id) => id !== hostId);
      });
    },
    updateRollIfPresent: (rollId, roll) => {
      set((state) => {
        const rollIndex = state.visibleRolls.findIndex(
          ({ id }) => id === rollId,
        );
        if (rollIndex >= 0) {
          state.visibleRolls[rollIndex].roll = roll;
        }
      });
    },
    removeRollIfPresent: (rollId) => {
      set((state) => {
        state.visibleRolls = state.visibleRolls.filter(
          ({ id }) => id !== rollId,
        );
      });
    },
    setCurrentReferenceTab: (tab) => {
      set((state) => {
        state.currentReferenceTab = tab;
      });
    },
    setGameLogNotificationCount: (count) => {
      set((state) => {
        state.gameLogNotificationCount =
          state.openGameLogs.length > 0 ? 0 : count;
      });
    },
    addOpenGameLog: (logId) => {
      set((state) => {
        state.openGameLogs.push(logId);
        state.gameLogNotificationCount = 0;
      });
    },
    removeOpenGameLog: (logId) => {
      set((state) => {
        state.openGameLogs = state.openGameLogs.filter((id) => id !== logId);
      });
    },
    resetReference: () => {
      set((state) => {
        state.currentReferenceTab = defaultAppState.currentReferenceTab;
        state.gameLogNotificationCount =
          defaultAppState.gameLogNotificationCount;
      });
    },
  })),
  deepEqual,
);

export function useAnnouncement() {
  return useAppState((state) => state.announcement);
}

export function useAnnouncementId() {
  return useAppState((state) => state.announcementId);
}

export function useSetAnnouncement() {
  return useAppState((state) => state.setAnnouncement);
}

export function useOpenDataswornDialog() {
  return useAppState((state) => state.openDataswornDialog);
}

export function useSetColorScheme() {
  return useAppState((state) => state.setColorScheme);
}

/**
 * Registers a place that can show the recent roll cards, and says whether it
 * is the one showing them: the most recently mounted, so an open dialog shows
 * them in place of the page behind it.
 */
export function useIsActiveRollCardHost(isPage = false): boolean {
  const hostId = useId();
  const addHost = useAppState((state) => state.addRollCardHost);
  const removeHost = useAppState((state) => state.removeRollCardHost);

  useLayoutEffect(() => {
    addHost(hostId, isPage);
    return () => removeHost(hostId);
  }, [hostId, isPage, addHost, removeHost]);

  return useAppState(
    (state) => state.rollCardHosts[state.rollCardHosts.length - 1] === hostId,
  );
}

/**
 * Counts the Game Log as on screen while `open`, which clears its unread
 * count and keeps it at 0 until every open log has closed.
 */
export function useGameLogOpen(open: boolean) {
  const logId = useId();
  const addOpenGameLog = useAppState((state) => state.addOpenGameLog);
  const removeOpenGameLog = useAppState((state) => state.removeOpenGameLog);

  useLayoutEffect(() => {
    if (!open) return;
    addOpenGameLog(logId);
    return () => removeOpenGameLog(logId);
  }, [open, logId, addOpenGameLog, removeOpenGameLog]);
}

export function useAddRollSnackbar() {
  return useAppState((state) => state.addRoll);
}

export function getDefaultColorScheme() {
  const isJune = new Date().getMonth() === 5;
  return isJune ? ColorScheme.PrideTraditional : ColorScheme.Default;
}
