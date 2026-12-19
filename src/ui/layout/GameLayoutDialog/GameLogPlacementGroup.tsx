import { useTranslation } from "react-i18next";

import { RadioCard, RadioCardGroup } from "../../components/RadioCard";
import {
  GameLayoutChoice,
  GameLogColumn,
  GameLogColumnSetting,
  SheetFirstGameLogPlacement,
} from "./gameLayoutTypes";

export interface GameLogPlacementGroupProps {
  /** The layout chosen in the dialog, whose places for the log are shown. */
  layout: GameLayoutChoice;
  gameLog: GameLogColumnSetting;
}

const GAME_LOG_COLUMNS: readonly GameLogColumn[] = ["start", "main", "end"];

const SHEET_FIRST_PLACEMENTS: readonly SheetFirstGameLogPlacement[] = [
  "reference",
  "tabs",
];

/**
 * The Game Layout dialog's Game Log choice, for the layout chosen: one of
 * Notes First's three columns, or in Sheet First the reference column or
 * the center tabs.
 */
export function GameLogPlacementGroup(props: GameLogPlacementGroupProps) {
  const { layout, gameLog } = props;
  const { t } = useTranslation();
  const label = t("ui.game-layout-dialog.game-log-label", "Game Log");

  if (layout === "sheetFirst") {
    const names: Record<SheetFirstGameLogPlacement, string> = {
      reference: gameLog.columnNames.end,
      tabs: t("ui.game-layout-dialog.game-log-center-tabs", "Center Tabs"),
    };
    return (
      <RadioCardGroup<SheetFirstGameLogPlacement>
        label={label}
        description={t(
          "ui.game-layout-dialog.game-log-sheet-first-description",
          "Where the Game Log is in Sheet First.",
        )}
        value={gameLog.sheetFirstPlacement}
        onValueChange={gameLog.onSheetFirstPlacementChange}
        minCardWidth="160px"
        css={{ mt: "6" }}
      >
        {SHEET_FIRST_PLACEMENTS.map((placement) => (
          <RadioCard<SheetFirstGameLogPlacement>
            key={placement}
            value={placement}
            title={names[placement]}
            size="sm"
          />
        ))}
      </RadioCardGroup>
    );
  }

  return (
    <RadioCardGroup<GameLogColumn>
      label={label}
      description={t(
        "ui.game-layout-dialog.game-log-description",
        "The column the Game Log is in.",
      )}
      value={gameLog.column}
      onValueChange={gameLog.onColumnChange}
      minCardWidth="160px"
      css={{ mt: "6" }}
    >
      {GAME_LOG_COLUMNS.map((column) => (
        <RadioCard<GameLogColumn>
          key={column}
          value={column}
          title={gameLog.columnNames[column]}
          size="sm"
        />
      ))}
    </RadioCardGroup>
  );
}
