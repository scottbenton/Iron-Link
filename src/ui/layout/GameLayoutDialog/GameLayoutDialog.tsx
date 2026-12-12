import { useTranslation } from "react-i18next";

import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogDescription,
  DialogDoneButton,
  DialogHeader,
} from "../../components/Dialog";
import { RadioCard, RadioCardGroup } from "../../components/RadioCard";
import { GameLayoutSketch } from "./GameLayoutSketch";
import {
  GameLayoutChoice,
  GameLogColumn,
  GameLogColumnSetting,
} from "./gameLayoutTypes";

export interface GameLayoutDialogProps {
  open: boolean;
  onClose: () => void;
  /** The layout on this device now. */
  value: GameLayoutChoice;
  /** Called as soon as a layout is chosen; Done only closes. */
  onValueChange: (layout: GameLayoutChoice) => void;
  /**
   * A line above the choices, for when the dialog opens unasked: to say what
   * it is for and where to find it again.
   */
  intro?: string;
  /**
   * The Game Log's column, for a second group that moves the log. Game pages
   * pass it; elsewhere there is no Game Log to move. Sheet First keeps the
   * log in its reference column, so the group is disabled while Sheet First
   * is chosen.
   */
  gameLog?: GameLogColumnSetting;
}

const GAME_LOG_COLUMNS: readonly GameLogColumn[] = ["start", "main", "end"];

/**
 * Chooses the game page's layout on this device: two cards, each with a
 * rough sketch of its columns. A choice applies at once, so the dialog ends
 * with Done rather than Cancel and Save.
 */
export function GameLayoutDialog(props: GameLayoutDialogProps) {
  const { open, onClose, value, onValueChange, intro, gameLog } = props;
  const { t } = useTranslation();
  const sheetFirst = value === "sheetFirst";

  return (
    <Dialog open={open} onClose={onClose} size="md">
      <DialogHeader title={t("ui.game-layout-dialog.title", "Game Layout")} />
      <DialogBody>
        {intro && <DialogDescription>{intro}</DialogDescription>}
        <RadioCardGroup<GameLayoutChoice>
          label={t(
            "ui.game-layout-dialog.label",
            "How the game page is arranged",
          )}
          hideLabel
          description={t(
            "ui.game-layout-dialog.description",
            "On this device only. Phones always show one column at a time.",
          )}
          value={value}
          onValueChange={onValueChange}
          minCardWidth="220px"
        >
          <RadioCard<GameLayoutChoice>
            value="notesFirst"
            title={t("ui.game-layout-dialog.notes-first", "Notes First")}
            description={t(
              "ui.game-layout-dialog.notes-first-description",
              "Notes in the middle, the sheet and reference beside them",
            )}
          >
            <GameLayoutSketch layout="notesFirst" />
          </RadioCard>
          <RadioCard<GameLayoutChoice>
            value="sheetFirst"
            title={t("ui.game-layout-dialog.sheet-first", "Sheet First")}
            description={t(
              "ui.game-layout-dialog.sheet-first-description",
              "The character sheet as the page, notes in its last tab",
            )}
          >
            <GameLayoutSketch layout="sheetFirst" />
          </RadioCard>
        </RadioCardGroup>
        {gameLog && (
          <RadioCardGroup<GameLogColumn>
            // The Tab stop starts on the card checked when the group mounts,
            // so a new group for each layout keeps it on the checked card.
            key={value}
            label={t("ui.game-layout-dialog.game-log-label", "Game Log")}
            description={
              sheetFirst
                ? t(
                    "ui.game-layout-dialog.game-log-sheet-first",
                    "The Game Log stays in the Reference column in Sheet First.",
                  )
                : t(
                    "ui.game-layout-dialog.game-log-description",
                    "The column the Game Log is in.",
                  )
            }
            value={sheetFirst ? "end" : gameLog.column}
            onValueChange={gameLog.onColumnChange}
            disabled={sheetFirst}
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
        )}
      </DialogBody>
      <DialogActions>
        <DialogDoneButton />
      </DialogActions>
    </Dialog>
  );
}
