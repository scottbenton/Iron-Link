import { useTranslation } from "react-i18next";

import { RadioCard, RadioCardGroup } from "../../components/RadioCard";
import {
  GameLayoutChoice,
  GameLogColumn,
  GameLogColumnSetting,
  SheetFirstGameLogColumn,
} from "./gameLayoutTypes";

export interface GameLogColumnGroupProps {
  /** The layout chosen in the dialog, whose places for the log are shown. */
  layout: GameLayoutChoice;
  gameLog: GameLogColumnSetting;
}

const GAME_LOG_COLUMNS: readonly GameLogColumn[] = ["start", "main", "end"];

const SHEET_FIRST_COLUMNS: readonly SheetFirstGameLogColumn[] = [
  "reference",
  "tabs",
];

/**
 * The Game Layout dialog's Game Log choice, for the layout chosen: one of
 * Notes First's three columns, or one of Sheet First's two places, the
 * reference column or the center tabs.
 */
export function GameLogColumnGroup(props: GameLogColumnGroupProps) {
  const { layout, gameLog } = props;
  const { t } = useTranslation();
  const label = t("ui.game-layout-dialog.game-log-label", "Game Log");

  if (layout === "sheetFirst") {
    return (
      <RadioCardGroup<SheetFirstGameLogColumn>
        label={label}
        description={t(
          "ui.game-layout-dialog.game-log-sheet-first-description",
          "Where the Game Log is in Sheet First.",
        )}
        value={gameLog.sheetFirstColumn}
        onValueChange={gameLog.onSheetFirstColumnChange}
        minCardWidth="160px"
        css={{ mt: "6" }}
      >
        {SHEET_FIRST_COLUMNS.map((column) => (
          <RadioCard<SheetFirstGameLogColumn>
            key={column}
            value={column}
            title={gameLog.sheetFirstColumnNames[column]}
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
