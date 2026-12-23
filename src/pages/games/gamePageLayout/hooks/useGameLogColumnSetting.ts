import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";

import {
  GameLogColumn,
  GameLogColumnSetting,
  SheetFirstGameLogColumn,
} from "ui/layout";

import { useCharacterIdOptional } from "pages/games/characterSheet/hooks/useCharacterId";

import { useSetAnnouncement } from "stores/appState.store";
import { useBlockLayoutStore } from "stores/blockLayout.store";

import { moveBlock, slotOf } from "../blocks/blockLayout";
import {
  SheetFirstSlotId,
  moveSheetFirstBlock,
  sheetFirstSlotOf,
} from "../blocks/sheetFirstLayout";
import { useIsOnCharacterCreatePage } from "./useIsOnCharacterCreatePage";
import { useSlotTitles } from "./useSlotTitles";

/**
 * The Game Layout dialog's Game Log choice: the slot each layout keeps the
 * log in, each slot's name and a move for each layout, announced by name.
 * Notes First's columns are named by their headings; Sheet First's slots
 * are the Reference column and the center tabs. None on character creation,
 * which has no columns.
 */
export function useGameLogColumnSetting(): GameLogColumnSetting | undefined {
  const { t } = useTranslation();
  const setAnnouncement = useSetAnnouncement();
  const isOnCreatePage = useIsOnCharacterCreatePage();
  const columnNames = useSlotTitles(!!useCharacterIdOptional());
  const column = useBlockLayoutStore((state) =>
    slotOf(state.layout, "game-log"),
  );
  const sheetFirstColumn = useBlockLayoutStore((state) =>
    sheetFirstSlotOf(state.sheetFirstLayout, "game-log"),
  );
  const setLayout = useBlockLayoutStore((state) => state.setLayout);
  const setSheetFirstLayout = useBlockLayoutStore(
    (state) => state.setSheetFirstLayout,
  );

  const sheetFirstColumnNames = useMemo(
    (): Record<SheetFirstSlotId, string> => ({
      reference: t("game.reference", "Reference"),
      tabs: t("game.layout.center-tabs", "Center Tabs"),
    }),
    [t],
  );

  const onColumnChange = useCallback(
    (to: GameLogColumn) => {
      const layout = useBlockLayoutStore.getState().layout;
      const moved = moveBlock(layout, "game-log", to);
      if (moved === layout) return;
      setLayout(moved);
      setAnnouncement(
        t(
          "game.game-log-moved-to-column",
          "Game Log moved to the {{column}} column",
          { column: columnNames[to] },
        ),
      );
    },
    [columnNames, setAnnouncement, setLayout, t],
  );

  const onSheetFirstColumnChange = useCallback(
    (to: SheetFirstGameLogColumn) => {
      const layout = useBlockLayoutStore.getState().sheetFirstLayout;
      const moved = moveSheetFirstBlock(layout, "game-log", to);
      if (moved === layout) return;
      setSheetFirstLayout(moved);
      setAnnouncement(
        to === "tabs"
          ? t(
              "game.game-log-moved-to-center-tabs",
              "Game Log moved to the center tabs",
            )
          : t(
              "game.game-log-moved-to-column",
              "Game Log moved to the {{column}} column",
              { column: sheetFirstColumnNames.reference },
            ),
      );
    },
    [setAnnouncement, setSheetFirstLayout, sheetFirstColumnNames, t],
  );

  return useMemo(
    () =>
      isOnCreatePage
        ? undefined
        : {
            column,
            columnNames,
            onColumnChange,
            sheetFirstColumn,
            sheetFirstColumnNames,
            onSheetFirstColumnChange,
          },
    [
      isOnCreatePage,
      column,
      columnNames,
      onColumnChange,
      sheetFirstColumn,
      sheetFirstColumnNames,
      onSheetFirstColumnChange,
    ],
  );
}
