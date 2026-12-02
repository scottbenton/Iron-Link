import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { Radio, RadioGroup } from "ui/components/RadioGroup";

import { useGamePermissions } from "pages/games/gamePageLayout/hooks/usePermissions";

import {
  getDisplayedEditPermissions,
  getEditPermissionOptions,
} from "stores/characterAccess";
import {
  useGameCharacter,
  useGameCharactersStore,
} from "stores/gameCharacters.store";

import { CharacterEditPermissions } from "repositories/character.repository";

import { useCharacterIdOptional } from "../../hooks/useCharacterId";
import { useIsOwnerOfCharacter } from "../../hooks/useIsOwnerOfCharacter";

export interface CharacterEditAccessDialogProps {
  open: boolean;
  onClose: () => void;
}

export function CharacterEditAccessDialog(
  props: CharacterEditAccessDialogProps,
) {
  const { open, onClose } = props;

  const { t } = useTranslation();

  const characterId = useCharacterIdOptional();
  const isOwner = useIsOwnerOfCharacter();
  const { gameType } = useGamePermissions();

  const currentEditPermissions = useGameCharacter((character) =>
    character
      ? getDisplayedEditPermissions(character.editPermissions, gameType)
      : CharacterEditPermissions.OnlyOwner,
  );
  const updateEditPermissions = useGameCharactersStore(
    (store) => store.updateCharacterEditPermissions,
  );

  const [editPermissions, setEditPermissions] = useState(
    currentEditPermissions,
  );
  useEffect(() => {
    if (open) {
      setEditPermissions(currentEditPermissions);
    }
  }, [currentEditPermissions, open]);

  const options = getEditPermissionOptions(gameType);
  if (!isOwner || options.length === 0) {
    return null;
  }

  const labels: Record<CharacterEditPermissions, string> = {
    [CharacterEditPermissions.OnlyOwner]: t(
      "character.edit-access.only-owner",
      "Only Me",
    ),
    [CharacterEditPermissions.GuidesAndOwner]: t(
      "character.edit-access.guides-and-owner",
      "Me and the Guides",
    ),
    [CharacterEditPermissions.AllPlayers]: t(
      "character.edit-access.all-players",
      "All Players",
    ),
  };

  const handleSave = () => {
    onClose();
    if (characterId && editPermissions !== currentEditPermissions) {
      updateEditPermissions(characterId, editPermissions).catch(() => {});
    }
  };

  return (
    <Dialog open={open} onClose={onClose} onSubmit={handleSave}>
      <DialogHeader title={t("character.edit-access.title", "Edit Access")} />
      <DialogBody>
        <RadioGroup<CharacterEditPermissions>
          label={t("character.edit-access.label", "Who can edit this sheet?")}
          value={editPermissions}
          onValueChange={setEditPermissions}
        >
          {options.map((option) => (
            <Radio key={option} value={option} label={labels[option]} />
          ))}
        </RadioGroup>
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
