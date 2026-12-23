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

import { DEFAULT_IMAGE_CROP, ImageCrop } from "lib/imageCrop.lib";

// Chooses the part of an entry's image its icon shows, for a new upload or
// the stored image. The file itself is never cropped. Mount it to open it.
export function WorldEntryImageDialog({
  image,
  initialCrop,
  onClose,
  onSave,
}: {
  image: File | string;
  initialCrop: ImageCrop | null;
  onClose: () => void;
  // Resolves once saved; rejects (having said why) to keep the dialog open.
  onSave: (crop: ImageCrop) => Promise<void>;
}) {
  const { t } = useTranslation();
  const [crop, setCrop] = useState(initialCrop ?? DEFAULT_IMAGE_CROP);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await onSave(crop);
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
        <ImageCropper image={image} crop={crop} onChange={setCrop} />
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
