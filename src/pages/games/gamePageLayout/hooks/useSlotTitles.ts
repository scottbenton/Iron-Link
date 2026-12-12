import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { SlotId } from "../blocks/blockLayout";

/**
 * The headings of the game page's three columns with Notes First. The Game
 * Log choice names the columns by them too, so a choice reads the same as
 * the column it moves the log to.
 */
export function useSlotTitles(onCharacter: boolean): Record<SlotId, string> {
  const { t } = useTranslation();
  return useMemo(
    () => ({
      start: onCharacter
        ? t("character.character-sidebar.header", "Character")
        : t("game.overview-sidebar.header", "Game Overview"),
      main: t("game.notes", "Notes"),
      end: t("game.reference", "Reference"),
    }),
    [onCharacter, t],
  );
}
