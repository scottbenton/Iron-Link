import { ChangeEvent, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { ImageCropper } from "components/ImageCropper";

import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { TextField } from "ui/components/TextField";
import { ImageSquareIcon, TrashIcon } from "ui/icons";
import { HStack, Stack } from "ui/primitives";

import { useCharacterPortrait } from "stores/character.store";
import {
  useGameCharacter,
  useGameCharactersStore,
} from "stores/gameCharacters.store";

import { DEFAULT_IMAGE_CROP, ImageCrop } from "lib/imageCrop.lib";

import { readPortraitFile } from "../../../create/components/readPortraitFile";
import { useCharacterIdOptional } from "../../hooks/useCharacterId";

export interface CharacterDetailsDialogProps {
  open: boolean;
  onClose: () => void;
}

function sameCrop(a: ImageCrop, b: ImageCrop) {
  return (
    a.scale === b.scale &&
    a.position.x === b.position.x &&
    a.position.y === b.position.y
  );
}

// Renames the character and changes, re-crops or removes its portrait. It
// saves only what changed, and closes once that is saved.
export function CharacterDetailsDialog(props: CharacterDetailsDialogProps) {
  const { open, onClose } = props;

  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);

  const characterId = useCharacterIdOptional();

  const initialName = useGameCharacter((character) => character?.name ?? "");
  const initialPortraitSettings = useGameCharacter(
    (character) => character?.profileImage,
  );

  const updateCharacterName = useGameCharactersStore(
    (state) => state.updateCharacterName,
  );
  const updateCharacterPortrait = useGameCharactersStore(
    (state) => state.updateCharacterPortrait,
  );
  const removeCharacterPortrait = useGameCharactersStore(
    (state) => state.removeCharacterPortrait,
  );

  const initialFileUrl = useCharacterPortrait(characterId ?? "").url;
  const initialCrop: ImageCrop = initialPortraitSettings
    ? {
        scale: initialPortraitSettings.scale,
        position: initialPortraitSettings.position,
      }
    : DEFAULT_IMAGE_CROP;

  const [isLoading, setIsLoading] = useState(false);

  const [name, setName] = useState(initialName);
  useEffect(() => {
    setName(initialName);
  }, [initialName]);

  // A string is the saved portrait's URL; a File is a new image.
  const [file, setFile] = useState<File | string | undefined>(initialFileUrl);
  const [crop, setCrop] = useState<ImageCrop>(initialCrop);
  useEffect(() => {
    setCrop(
      initialPortraitSettings
        ? {
            scale: initialPortraitSettings.scale,
            position: initialPortraitSettings.position,
          }
        : DEFAULT_IMAGE_CROP,
    );
  }, [initialPortraitSettings]);

  useEffect(() => {
    setFile((prevFile) =>
      !prevFile || typeof prevFile === "string" ? initialFileUrl : prevFile,
    );
  }, [initialFileUrl]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = readPortraitFile(event, t);
    if (!chosen) return;
    setFile(chosen);
    setCrop(DEFAULT_IMAGE_CROP);
  };
  const handleClearFile = () => {
    setFile(undefined);
    setCrop(DEFAULT_IMAGE_CROP);
  };

  const handleSave = () => {
    if (isLoading || !characterId) return;
    setIsLoading(true);

    const promises: Promise<unknown>[] = [];
    if (name && name !== initialName) {
      promises.push(updateCharacterName(characterId, name));
    }
    if (!file) {
      if (initialPortraitSettings || initialFileUrl) {
        promises.push(removeCharacterPortrait(characterId));
      }
    } else if (typeof file !== "string" || !sameCrop(crop, initialCrop)) {
      promises.push(
        updateCharacterPortrait(
          characterId,
          crop.scale,
          crop.position,
          typeof file === "string" ? undefined : file,
        ),
      );
    }

    Promise.all(promises)
      .then(() => {
        onClose();
      })
      .catch(() => {})
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <Dialog open={open} onClose={onClose} onSubmit={handleSave}>
      <DialogHeader
        title={t(
          "character.character-sidebar.change-character-name-portrait",
          "Change Character Name and Portrait",
        )}
      />
      <DialogBody>
        <Stack gap="4">
          <TextField
            label={t("character.name", "Name")}
            value={name}
            onValueChange={setName}
          />
          <input
            ref={inputRef}
            hidden
            accept="image/*"
            type="file"
            onChange={handleFileChange}
          />
          <HStack gap="2" flexWrap="wrap">
            <Button
              startIcon={<ImageSquareIcon />}
              onClick={() => inputRef.current?.click()}
            >
              {file
                ? t("character.character-sidebar.change-image", "Change Image")
                : t("character.character-sidebar.upload-image", "Upload Image")}
            </Button>
            {file && (
              <Button startIcon={<TrashIcon />} onClick={handleClearFile}>
                {t("character.character-sidebar.remove-image", "Remove Image")}
              </Button>
            )}
          </HStack>
          {file && (
            <Stack alignItems="center">
              <ImageCropper image={file} crop={crop} onChange={setCrop} />
            </Stack>
          )}
        </Stack>
      </DialogBody>
      <DialogActions>
        <Button variant="ghost" onClick={onClose} disabled={isLoading}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          variant="primary"
          type="submit"
          loading={isLoading}
          loadingLabel={t("common.saving", "Saving")}
        >
          {t("common.save-changes", "Save Changes")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
