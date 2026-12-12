import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { GameLogColumn, GameLogColumnSetting } from "ui/layout";

import { useCharacterIdOptional } from "pages/games/characterSheet/hooks/useCharacterId";

import { useSetAnnouncement } from "stores/appState.store";
import { useBlockLayoutStore } from "stores/blockLayout.store";

import { moveBlock, slotOf } from "../blocks/blockLayout";
import { useIsOnCharacterCreatePage } from "./useIsOnCharacterCreatePage";
import { useSlotTitles } from "./useSlotTitles";

/**
 * The Game Layout dialog's Game Log choice: the column that holds the log,
 * the columns' names (their headings) and a move, announced by name. None on
 * character creation, which has no columns. Sheet First still gets it, so the
 * dialog can show it there, disabled.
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

  return useMemo(
    () =>
      isOnCreatePage ? undefined : { column, columnNames, onColumnChange },
    [isOnCreatePage, column, columnNames, onColumnChange],
  );
}
