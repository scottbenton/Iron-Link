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
  return [
    {
      version: "0.3.0",
      title: t("release-notes.0-3-0.title", "Worlds are here"),
      paragraphs: [
        t(
          "release-notes.0-3-0.worlds",
          "Worlds are now on for everyone. Build your setting with categories and entries, roll on oracles, set your truths, and keep notes, images and maps in one place.",
        ),
        t(
          "release-notes.0-3-0.games",
          "Link a world to any of your games to see it alongside your notes. Guides can keep their prep and secrets private while sharing the rest with their players.",
        ),
      ],
      link: {
        href: "https://scottbenton.dev/blog/iron-link-beta-0-3",
        label: t("release-notes.0-3-0.link", "Read more about Beta 0.3"),
      },
    },
  ];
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
