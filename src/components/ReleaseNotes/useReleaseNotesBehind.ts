import { useEffect } from "react";

import { useUID } from "stores/auth.store";
import { useReleaseNotesStore } from "stores/releaseNotes.store";

import { compareVersions, getAppVersion } from "lib/appVersion.lib";

// Whether the signed-in person last saw an older version than this one, which
// is when ReleaseNotesDialog (and the note text) is worth loading. Kept apart
// from the notes so this check can run on every page. An account with no
// version yet starts on the running one without seeing anything.
export function useReleaseNotesBehind(): boolean {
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

  useEffect(() => {
    if (uid && loaded && currentVersion && lastSeenVersion === null) {
      markVersionSeen(uid, currentVersion);
    }
  }, [uid, loaded, currentVersion, lastSeenVersion, markVersionSeen]);

  return (
    loaded &&
    !!currentVersion &&
    lastSeenVersion !== null &&
    (compareVersions(lastSeenVersion, currentVersion) ?? 0) < 0
  );
}
