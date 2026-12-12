import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { TextField } from "ui/components/TextField";

import { useGameStore } from "stores/game.store";

import { useGameIdOptional } from "../../gamePageLayout/hooks/useGameId";

export interface GameNameDialogProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Renames the game. It closes once the new name is saved, and stays open
 * with an error if it could not be.
 */
export function GameNameDialog(props: GameNameDialogProps) {
  const { open, onClose } = props;

  const { t } = useTranslation();

  const gameId = useGameIdOptional();
  const gameName = useGameStore((store) => store.game?.name);

  const [newGameName, setNewGameName] = useState(gameName ?? "");
  useEffect(() => {
    setNewGameName(gameName ?? "");
  }, [gameName]);

  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const changeName = useGameStore((store) => store.updateGameName);
  const handleSave = () => {
    if (!gameId || saving) return;
    setSaving(true);
    setFailed(false);
    changeName(gameId, newGameName)
      .then(() => onClose())
      .catch(() => setFailed(true))
      .finally(() => setSaving(false));
  };
  const handleClose = () => {
    setFailed(false);
    onClose();
  };

  return (
    <Dialog open={!!gameId && open} onClose={handleClose} onSubmit={handleSave}>
      <DialogHeader
        title={t("game.overview-sidebar.change-name", "Change Game Name")}
      />
      <DialogBody>
        {failed && (
          <Alert tone="danger" role="alert">
            {t(
              "game.overview-sidebar.game-name-error",
              "The game name could not be saved. Try again.",
            )}
          </Alert>
        )}
        <TextField
          label={t("game.overview-sidebar.game-name", "Game Name")}
          value={newGameName}
          onValueChange={setNewGameName}
        />
      </DialogBody>
      <DialogActions>
        <Button variant="ghost" onClick={handleClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          variant="primary"
          type="submit"
          loading={saving}
          loadingLabel={t("common.saving", "Saving")}
        >
          {t("common.save", "Save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
