import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { ConditionMeter } from "ui/game/ConditionMeter";
import { capitalize } from "ui/game/shared";
import { Box } from "ui/primitives";

import { useStatRules } from "stores/dataswornTree.store";
import {
  useGameCharacter,
  useGameCharactersStore,
} from "stores/gameCharacters.store";

import { useCharacterIdOptional } from "../../hooks/useCharacterId";

export interface CharacterStatsDialogProps {
  open: boolean;
  onClose: () => void;
}

export function CharacterStatsDialog(props: CharacterStatsDialogProps) {
  const { open, onClose } = props;

  const { t } = useTranslation();

  const characterId = useCharacterIdOptional();
  const stats = useGameCharacter((character) => character?.stats ?? {});
  const updateCharacterStats = useGameCharactersStore(
    (store) => store.updateCharacterStats,
  );
  const statRules = useStatRules();

  const [localStatValues, setLocalStatValues] = useState({ ...stats });
  useEffect(() => {
    setLocalStatValues({ ...stats });
  }, [stats]);

  const handleSave = () => {
    if (characterId) {
      updateCharacterStats(characterId, localStatValues).catch(() => {});
    }
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} onSubmit={handleSave}>
      <DialogHeader
        title={t("character.character-sidebar.update-stats", "Update Stats")}
      />
      <DialogBody>
        <Box display="flex" flexWrap="wrap" gap="2">
          {Object.entries(statRules).map(([statKey, statRule]) => (
            <ConditionMeter
              key={statKey}
              label={capitalize(statRule.label)}
              value={localStatValues[statKey] ?? 0}
              onChange={(value) => {
                setLocalStatValues((prev) => ({
                  ...prev,
                  [statKey]: value,
                }));
              }}
              min={-9}
              max={9}
            />
          ))}
        </Box>
      </DialogBody>
      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button variant="primary" type="submit">
          {t("common.save-changes", "Save Changes")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
