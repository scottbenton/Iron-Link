import { TFunction } from "i18next";

import { compareVersions } from "lib/appVersion.lib";

export interface ReleaseNote {
  // The package.json version that shipped these notes.
  version: string;
  title: string;
  // Markdown, rendered by MarkdownRenderer. Web links open in a new tab.
  body: string;
}

// Notes for each user-facing release, newest first. A release with notes bumps
// package.json's version and adds an entry here for that version; people whose
// last seen version is older see it once, the next time they open the app.
export function getReleaseNotes(t: TFunction): ReleaseNote[] {
  void t;
  return [];
}

// The notes released after lastSeenVersion, up to and including the running
// version, newest first. Nothing when either version cannot be read.
export function getUnseenReleaseNotes(
  notes: ReleaseNote[],
  lastSeenVersion: string,
  currentVersion: string,
): ReleaseNote[] {
  return notes
    .filter((note) => {
      const afterLastSeen = compareVersions(note.version, lastSeenVersion);
      const notAfterCurrent = compareVersions(note.version, currentVersion);
      return (
        afterLastSeen !== undefined &&
        afterLastSeen > 0 &&
        notAfterCurrent !== undefined &&
        notAfterCurrent <= 0
      );
    })
    .sort((a, b) => compareVersions(b.version, a.version) ?? 0);
}
