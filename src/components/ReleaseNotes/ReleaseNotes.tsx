import { Suspense, lazy } from "react";

import { useReleaseNotesBehind } from "./useReleaseNotesBehind";

// The dialog brings the note text with it, so it loads only for someone who
// has missed a release.
const ReleaseNotesDialog = lazy(() => import("./ReleaseNotesDialog"));

export function ReleaseNotes() {
  const behind = useReleaseNotesBehind();
  if (!behind) return null;
  return (
    <Suspense fallback={null}>
      <ReleaseNotesDialog />
    </Suspense>
  );
}
