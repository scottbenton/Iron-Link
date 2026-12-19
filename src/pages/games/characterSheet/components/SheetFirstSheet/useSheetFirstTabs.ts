import { useTranslation } from "react-i18next";

import type { SheetFirstBlock } from "pages/games/gamePageLayout/columns/useSheetFirstBlocks";

import { SheetFirstTab } from "stores/gamePageLayout.store";

import { useImpactsWording } from "../../hooks/useImpactsWording";
import { useSpecialTrackKind } from "../../hooks/useSpecialTrackKind";

/**
 * The Sheet First sheet's tabs, Notes last, with any blocks the layout puts
 * in the center tabs before them. The third tab is named for the game:
 * Debilities or Impacts, then Legacy where the special tracks are
 * Starforged's legacies, and Experience otherwise.
 */
export function useSheetFirstTabs(
  blocks: SheetFirstBlock[],
): { id: SheetFirstTab; title: string; unread?: number }[] {
  const { t } = useTranslation();
  const wording = useImpactsWording();
  const trackKind = useSpecialTrackKind();

  const impacts =
    wording === "ironsworn"
      ? t("character.character-sidebar.debilities", "Debilities")
      : t("character.character-sidebar.impacts", "Impacts");

  return [
    { id: "assets", title: t("character.character-sidebar.assets", "Assets") },
    { id: "tracks", title: t("character.character-sidebar.tracks", "Tracks") },
    {
      id: "legacy",
      title:
        trackKind === "legacy"
          ? t(
              "character.sheet-first.impacts-and-legacy",
              "{{impacts}} and Legacy",
              {
                impacts,
              },
            )
          : t(
              "character.sheet-first.impacts-and-experience",
              "{{impacts}} and Experience",
              { impacts },
            ),
    },
    ...blocks.map(({ id, title, unread }) => ({ id, title, unread })),
    { id: "notes", title: t("game.notes", "Notes") },
  ];
}
