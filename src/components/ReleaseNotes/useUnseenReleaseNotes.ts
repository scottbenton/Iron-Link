import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useUID } from "stores/auth.store";
import { useReleaseNotesStore } from "stores/releaseNotes.store";

import { getAppVersion } from "lib/appVersion.lib";

import {
  ReleaseNote,
  getReleaseNotes,
  getUnseenReleaseNotes,
} from "./releaseNotes.lib";

// The release notes the signed-in person has not seen, and a way to mark
// them seen. Used only once useReleaseNotesBehind says they are behind; an
// update with no notes moves straight to the running version without showing
// anything. The version never moves backwards, so a newer build sharing the
// database does not show its notes again here.
export function useUnseenReleaseNotes(): {
  notes: ReleaseNote[];
  markSeen: () => void;
} {
  const { t } = useTranslation();
  const uid = useUID();
  const currentVersion = getAppVersion();

  const markVersionSeen = useReleaseNotesStore(
    (store) => store.markVersionSeen,
  );
  const lastSeenVersion = useReleaseNotesStore(
    (store) => store.lastSeenVersion,
  );

  const notes = useMemo(
    () =>
      currentVersion && lastSeenVersion
        ? getUnseenReleaseNotes(
            getReleaseNotes(t),
            lastSeenVersion,
            currentVersion,
          )
        : [],
    [currentVersion, lastSeenVersion, t],
  );

  useEffect(() => {
    if (uid && currentVersion && notes.length === 0) {
      markVersionSeen(uid, currentVersion);
    }
  }, [uid, currentVersion, notes.length, markVersionSeen]);

  return {
    notes,
    markSeen: () => {
      if (uid && currentVersion) markVersionSeen(uid, currentVersion);
    },
  };
}
