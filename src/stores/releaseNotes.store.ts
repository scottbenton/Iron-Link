import deepEqual from "fast-deep-equal";
import { immer } from "zustand/middleware/immer";
import { createWithEqualityFn } from "zustand/traditional";

import { UserService } from "services/user.service";

interface ReleaseNotesState {
  // Whose last seen version is loaded; undefined until a load finishes.
  uid: string | undefined;
  // null for an account that has never recorded one.
  lastSeenVersion: string | null;
  loading: boolean;
}

interface ReleaseNotesActions {
  loadLastSeenVersion: (uid: string) => void;
  markVersionSeen: (uid: string, version: string) => void;
}

export const useReleaseNotesStore = createWithEqualityFn<
  ReleaseNotesState & ReleaseNotesActions
>()(
  immer((set, getState) => ({
    uid: undefined,
    lastSeenVersion: null,
    loading: false,

    loadLastSeenVersion: (uid) => {
      const state = getState();
      if (state.uid === uid || state.loading) return;
      set((draft) => {
        draft.loading = true;
      });
      UserService.getLastSeenVersion(uid)
        .then((version) => {
          set((draft) => {
            draft.uid = uid;
            draft.lastSeenVersion = version;
            draft.loading = false;
          });
        })
        .catch(() => {
          // Without a version there is nothing to compare, so show nothing.
          set((draft) => {
            draft.loading = false;
          });
        });
    },

    // Records the version at once so the notes close; a failed save only
    // means they show again on the next visit.
    markVersionSeen: (uid, version) => {
      set((draft) => {
        if (draft.uid === uid) draft.lastSeenVersion = version;
      });
      UserService.setLastSeenVersion(uid, version).catch(() => {});
    },
  })),
  deepEqual,
);
