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
import { GameLayoutChoice } from "./gameLayoutTypes";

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
}

/**
 * Chooses the game page's layout on this device: two cards, each with a
 * rough sketch of its columns. A choice applies at once, so the dialog ends
 * with Done rather than Cancel and Save.
 */
export function GameLayoutDialog(props: GameLayoutDialogProps) {
  const { open, onClose, value, onValueChange, intro } = props;
  const { t } = useTranslation();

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
      </DialogBody>
      <DialogActions>
        <DialogDoneButton />
      </DialogActions>
    </Dialog>
  );
}
