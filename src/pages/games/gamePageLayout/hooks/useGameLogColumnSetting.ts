import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";

import {
  GameLogColumn,
  GameLogColumnSetting,
  SheetFirstGameLogPlacement,
} from "ui/layout";

import { useCharacterIdOptional } from "pages/games/characterSheet/hooks/useCharacterId";

import { useSetAnnouncement } from "stores/appState.store";
import { useBlockLayoutStore } from "stores/blockLayout.store";
import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { moveBlock, slotOf } from "../blocks/blockLayout";
import { useIsOnCharacterCreatePage } from "./useIsOnCharacterCreatePage";
import { useSheetFirstGameLogInTabs } from "./useSheetFirstGameLogInTabs";
import { useSlotTitles } from "./useSlotTitles";

/**
 * The Game Layout dialog's Game Log choice: the Notes First column that
 * holds the log, the columns' names (their headings), Sheet First's place
 * for it (the reference or the center tabs), and a move for each layout,
 * announced by name. None on character creation, which has no columns.
 */
export function useGameLogColumnSetting(): GameLogColumnSetting | undefined {
  const { t } = useTranslation();
  const setAnnouncement = useSetAnnouncement();
  const isOnCreatePage = useIsOnCharacterCreatePage();
  const columnNames = useSlotTitles(!!useCharacterIdOptional());
  const column = useBlockLayoutStore((state) =>
    slotOf(state.layout, "game-log"),
  );
  const setLayout = useBlockLayoutStore((state) => state.setLayout);
  const sheetFirstPlacement: SheetFirstGameLogPlacement =
    useSheetFirstGameLogInTabs() ? "tabs" : "reference";
  const setSheetFirstGameLog = useGamePageLayoutStore(
    (state) => state.setSheetFirstGameLog,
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

  const onSheetFirstPlacementChange = useCallback(
    (to: SheetFirstGameLogPlacement) => {
      const from =
        useGamePageLayoutStore.getState().sheetFirstGameLog === "tabs"
          ? "tabs"
          : "reference";
      if (to === from) return;
      setSheetFirstGameLog(to);
      setAnnouncement(
        to === "tabs"
          ? t(
              "game.game-log-moved-to-center-tabs",
              "Game Log moved to the center tabs",
            )
          : t(
              "game.game-log-moved-to-column",
              "Game Log moved to the {{column}} column",
              { column: columnNames.end },
            ),
      );
    },
    [columnNames, setAnnouncement, setSheetFirstGameLog, t],
  );

  return useMemo(
    () =>
      isOnCreatePage
        ? undefined
        : {
            column,
            columnNames,
            onColumnChange,
            sheetFirstPlacement,
            onSheetFirstPlacementChange,
          },
    [
      isOnCreatePage,
      column,
      columnNames,
      onColumnChange,
      sheetFirstPlacement,
      onSheetFirstPlacementChange,
    ],
  );
}
