import type { TFunction } from "i18next";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { NoteCardMarker } from "ui/game/NoteCard";
import { UsersIcon } from "ui/icons";

import { useGamePermissions } from "pages/games/gamePageLayout/hooks/usePermissions";

import { GameType } from "repositories/game.repository";
import { ReadPermissions } from "repositories/shared.types";

// Who besides its author can read a folder or note, or undefined while only
// its author can.
export function getNoteSharedLabel(
  readPermissions: ReadPermissions,
  t: TFunction,
): string | undefined {
  switch (readPermissions) {
    case ReadPermissions.AllPlayers:
      return t(
        "notes.shared-marker.all-players",
        "Shared with everyone in the game",
      );
    case ReadPermissions.OnlyGuides:
    case ReadPermissions.GuidesAndAuthor:
      return t("notes.shared-marker.guides", "Shared with Guides");
    case ReadPermissions.Public:
      return t("notes.shared-marker.public", "Shared publicly");
    default:
      return undefined;
  }
}

// The marker after a folder or note card's title saying who it is shared
// with. Solo games have no one to share with, so they show none.
export function useNoteSharedMarker(
  readPermissions: ReadPermissions,
): ReactNode {
  const { t } = useTranslation();
  const { gameType } = useGamePermissions();
  if (gameType === GameType.Solo) return undefined;
  const label = getNoteSharedLabel(readPermissions, t);
  return label ? <NoteCardMarker icon={UsersIcon} label={label} /> : undefined;
}
