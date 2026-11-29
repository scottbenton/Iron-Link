import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useUID } from "stores/auth.store";
import { useReleaseNotesStore } from "stores/releaseNotes.store";

import { compareVersions, getAppVersion } from "lib/appVersion.lib";

import {
  ReleaseNote,
  getReleaseNotes,
  getUnseenReleaseNotes,
} from "./releaseNotes";

// The release notes the signed-in person has not seen, and a way to mark
// them seen. An account with no version yet, or an update with no notes,
// moves straight to the running version without showing anything. The
// version never moves backwards, so a newer build sharing the database does
// not show its notes again here.
export function useUnseenReleaseNotes(): {
  notes: ReleaseNote[];
  markSeen: () => void;
} {
  const { t } = useTranslation();
  const uid = useUID();
  const currentVersion = getAppVersion();

  const loadLastSeenVersion = useReleaseNotesStore(
    (store) => store.loadLastSeenVersion,
  );
  const markVersionSeen = useReleaseNotesStore(
    (store) => store.markVersionSeen,
  );
  const loaded = useReleaseNotesStore((store) => !!uid && store.uid === uid);
  const lastSeenVersion = useReleaseNotesStore(
    (store) => store.lastSeenVersion,
  );

  useEffect(() => {
    if (uid && currentVersion) loadLastSeenVersion(uid);
  }, [uid, currentVersion, loadLastSeenVersion]);

  const notes = useMemo(
    () =>
      loaded && currentVersion && lastSeenVersion
        ? getUnseenReleaseNotes(
            getReleaseNotes(t),
            lastSeenVersion,
            currentVersion,
          )
        : [],
    [loaded, currentVersion, lastSeenVersion, t],
  );

  const behind =
    !!currentVersion &&
    (lastSeenVersion === null ||
      (compareVersions(lastSeenVersion, currentVersion) ?? 0) < 0);

  useEffect(() => {
    if (uid && loaded && currentVersion && behind && notes.length === 0) {
      markVersionSeen(uid, currentVersion);
    }
  }, [uid, loaded, currentVersion, behind, notes.length, markVersionSeen]);

  return {
    notes,
    markSeen: () => {
      if (uid && currentVersion) markVersionSeen(uid, currentVersion);
    },
  };
}
