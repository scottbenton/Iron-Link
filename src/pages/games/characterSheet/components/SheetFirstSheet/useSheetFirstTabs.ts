import { useTranslation } from "react-i18next";

import { SheetFirstTab } from "stores/gamePageLayout.store";

import { useImpactsWording } from "../../hooks/useImpactsWording";
import { useSpecialTrackKind } from "../../hooks/useSpecialTrackKind";
import { useSheetFirstGameLogTab } from "./useSheetFirstGameLogTab";

/**
 * The Sheet First sheet's tabs, Notes last, with the Game Log before them
 * when Sheet First keeps it here. The third tab is named for the game:
 * Debilities or Impacts, then Legacy where the special tracks are
 * Starforged's legacies, and Experience otherwise.
 */
export function useSheetFirstTabs(): {
  id: SheetFirstTab;
  title: string;
  unread?: number;
}[] {
  const { t } = useTranslation();
  const wording = useImpactsWording();
  const trackKind = useSpecialTrackKind();
  const gameLogTab = useSheetFirstGameLogTab();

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
    ...(gameLogTab ? [gameLogTab] : []),
    { id: "notes", title: t("game.notes", "Notes") },
  ];
}
