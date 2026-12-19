import { useTranslation } from "react-i18next";

import type { BlockContext } from "pages/games/gamePageLayout/columns";
import { useSheetFirstBlocks } from "pages/games/gamePageLayout/columns/useSheetFirstBlocks";

import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { SheetFirstBlockPanel } from "./SheetFirstBlockPanel";
import { SheetFirstTabCard } from "./SheetFirstTabCard";

export interface SheetFirstTabsProps {
  /** A character's sheet, or the game's overview. */
  context: BlockContext;
}

/**
 * The Sheet First center tabs: the blocks its layout puts there, Notes
 * last, by default the rest of the sheet (or the game's characters,
 * shared assets and tracks). Each page keeps its open tab in the layout
 * store, so the Notes keybind can open it.
 */
export function SheetFirstTabs(props: SheetFirstTabsProps) {
  const { context } = props;
  const { t } = useTranslation();
  const blocks = useSheetFirstBlocks("tabs", context);
  const character = context === "character";
  const tab = useGamePageLayoutStore((state) =>
    character ? state.sheetFirstTab : state.sheetFirstOverviewTab,
  );
  const setTab = useGamePageLayoutStore((state) =>
    character ? state.setSheetFirstTab : state.setSheetFirstOverviewTab,
  );
  // A tab whose block the layout moved away, or that this page doesn't
  // have, opens the first.
  const open = blocks.some((block) => block.id === tab)
    ? tab
    : (blocks[0]?.id ?? tab);

  return (
    <SheetFirstTabCard
      label={
        character
          ? t("character.sheet-first.sections", "Sheet Sections")
          : t("game.overview-sidebar.sections", "Game Overview Sections")
      }
      tabs={blocks.map(({ id, title, unread }) => ({ id, title, unread }))}
      value={open}
      onValueChange={setTab}
    >
      {blocks.map((block) => (
        <SheetFirstBlockPanel
          key={block.id}
          block={block}
          context={context}
          open={open === block.id}
        />
      ))}
    </SheetFirstTabCard>
  );
}
