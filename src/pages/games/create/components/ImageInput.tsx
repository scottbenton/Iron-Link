import { ChangeEvent, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import {
  CharacterPortrait,
  PortraitPlaceholder,
} from "ui/game/CharacterPortrait";
import { CameraIcon } from "ui/icons";
import { Stack } from "ui/primitives";

import { CharacterPortraitSettings } from "stores/createCharacter.store";

import { PortraitUploaderDialog } from "./PortraitUploaderDialog";
import { readPortraitFile } from "./readPortraitFile";

export interface ImageInputProps {
  characterName: string;
  value: CharacterPortraitSettings;
  onChange: (value: CharacterPortraitSettings) => void;
}

// The new character's portrait: an empty portrait that opens the file
// picker and then the cropper, or the chosen portrait with a button that
// reopens the cropper on it.
export function ImageInput(props: ImageInputProps) {
  const { characterName, value, onChange } = props;
  const { t } = useTranslation();

  const file = value.image ?? undefined;
  const inputRef = useRef<HTMLInputElement>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  // An image picked from Add Portrait, waiting in the cropper. Nothing is
  // kept until the dialog's Upload.
  const [pickedFile, setPickedFile] = useState<File>();
  // Each opening starts the dialog afresh from the image it is given.
  const [dialogKey, setDialogKey] = useState(0);
  const openDialog = (picked?: File) => {
    setPickedFile(picked);
    setDialogKey((key) => key + 1);
    setDialogOpen(true);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = readPortraitFile(event, t);
    if (chosen) openDialog(chosen);
  };

  const [imageUrl, setImageUrl] = useState<string>();
  useEffect(() => {
    if (!file) {
      setImageUrl(undefined);
      return;
    }
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const crop =
    value.position && value.scale !== undefined
      ? { position: value.position, scale: value.scale }
      : undefined;

  return (
    <>
      <input
        ref={inputRef}
        hidden
        accept="image/*"
        type="file"
        onChange={handleFileChange}
      />
      {imageUrl ? (
        <Stack alignItems="center" gap="1">
          <CharacterPortrait
            name={characterName}
            portraitUrl={imageUrl}
            crop={crop}
            size="xl"
            shape="rounded"
            decorative
          />
          <Button
            size="sm"
            variant="ghost"
            startIcon={<CameraIcon />}
            onClick={() => openDialog()}
          >
            {t("character.create.change-portrait", "Change Portrait")}
          </Button>
        </Stack>
      ) : (
        <PortraitPlaceholder
          size="xl"
          shape="rounded"
          label={t("character.create.add-portrait", "Add Portrait")}
          onClick={() => inputRef.current?.click()}
        />
      )}
      <PortraitUploaderDialog
        key={dialogKey}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onUpload={(image, nextCrop) =>
          onChange({
            image,
            scale: nextCrop.scale,
            position: nextCrop.position,
          })
        }
        initialImage={pickedFile ?? file}
        initialCrop={pickedFile ? undefined : crop}
      />
    </>
  );
}
