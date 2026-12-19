import { useTranslation } from "react-i18next";

import { MedalIcon } from "ui/icons";

import { useImpactsWording } from "pages/games/characterSheet/hooks/useImpactsWording";
import { useSpecialTrackKind } from "pages/games/characterSheet/hooks/useSpecialTrackKind";

import {
  GameCharactersContent,
  LegacyContent,
} from "../blocks/sheetFirstBlockContents";
import { SheetFirstBlockId } from "../blocks/sheetFirstLayout";
import { BlockContext, BlockDefinition, useBlocks } from "./columnSections";

/** One of Sheet First's blocks, wherever its layout puts it. */
export type SheetFirstBlockDefinition = Omit<
  BlockDefinition,
  "id" | "sectionId"
> & { id: SheetFirstBlockId };

/**
 * Every block Sheet First can show, read from the game page's registry,
 * with Sheet First's own versions of the sheet: on a character's page the
 * band shows the character, so the sheet block can't show and Impacts and
 * Legacy (or Experience) is a block of its own, named for the game; on the
 * game's page the sheet block is its characters, the band holding the
 * game's name, and there is no Impacts and Legacy.
 */
export function useSheetFirstBlockDefinitions(
  context: BlockContext,
): SheetFirstBlockDefinition[] {
  const { t } = useTranslation();
  const wording = useImpactsWording();
  const trackKind = useSpecialTrackKind();
  const blocks = useBlocks(context);
  const character = context === "character";

  const impacts =
    wording === "ironsworn"
      ? t("character.character-sidebar.debilities", "Debilities")
      : t("character.character-sidebar.impacts", "Impacts");

  return [
    ...blocks.map((block): SheetFirstBlockDefinition => {
      if (block.id !== "sheet") return block;
      return character
        ? { ...block, available: false }
        : { ...block, content: GameCharactersContent };
    }),
    {
      id: "legacy",
      title:
        trackKind === "legacy"
          ? t(
              "character.sheet-first.impacts-and-legacy",
              "{{impacts}} and Legacy",
              { impacts },
            )
          : t(
              "character.sheet-first.impacts-and-experience",
              "{{impacts}} and Experience",
              { impacts },
            ),
      icon: <MedalIcon />,
      available: character,
      content: LegacyContent,
    },
  ];
}
