import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ImageCropper } from "components/ImageCropper";

import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { TextArea } from "ui/components/TextArea";
import { Stack } from "ui/primitives";

import { DEFAULT_IMAGE_CROP, ImageCrop } from "lib/imageCrop.lib";

// The database's limit on an image description.
const DESCRIPTION_MAX_LENGTH = 1000;

// Chooses the part of an entry's image its icon shows, for a new upload or
// the stored image, and an optional description read in place of the image.
// The file itself is never cropped. Mount it to open it.
export function WorldEntryImageDialog({
  image,
  initialCrop,
  initialDescription,
  onClose,
  onSave,
}: {
  image: File | string;
  initialCrop: ImageCrop | null;
  initialDescription: string | null;
  onClose: () => void;
  // Resolves once saved; rejects (having said why) to keep the dialog open.
  // A blank description is saved as null.
  onSave: (crop: ImageCrop, description: string | null) => Promise<void>;
}) {
  const { t } = useTranslation();
  const [crop, setCrop] = useState(initialCrop ?? DEFAULT_IMAGE_CROP);
  const [description, setDescription] = useState(initialDescription ?? "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await onSave(crop, description.trim() || null);
      onClose();
    } catch {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open
      onClose={() => {
        if (!saving) onClose();
      }}
      onSubmit={handleSubmit}
    >
      <DialogHeader
        title={t("worlds.entries.crop-image-title", "Crop image")}
      />
      <DialogBody>
        <Stack gap="4">
          <ImageCropper image={image} crop={crop} onChange={setCrop} />
          <TextArea
            label={t(
              "worlds.entries.image-description",
              "Image description (optional)",
            )}
            description={t(
              "worlds.entries.image-description-help",
              "Say what the image shows. Screen readers read it in place of the image.",
            )}
            value={description}
            onValueChange={setDescription}
            maxLength={DESCRIPTION_MAX_LENGTH}
            minRows={2}
          />
        </Stack>
      </DialogBody>
      <DialogActions>
        <Button variant="ghost" onClick={onClose} disabled={saving}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={saving}
          loadingLabel={t("common.saving", "Saving")}
        >
          {t("common.save", "Save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
