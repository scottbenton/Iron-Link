import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { Checkbox } from "ui/components/Checkbox";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogDescription,
  DialogHeader,
} from "ui/components/Dialog";
import { TextField } from "ui/components/TextField";
import { Stack } from "ui/primitives";

export interface AltTextDialogProps {
  open: boolean;
  /** The saved text: empty for a decorative image, unset if never given. */
  altText: string | undefined;
  onClose: () => void;
  /** Saves the text, empty for a decorative image. */
  onSave: (altText: string | undefined) => void;
}

/**
 * Edits an image's alt text, or marks the image decorative so screen
 * readers skip it. Each opening starts from the saved text.
 */
export function AltTextDialog(props: AltTextDialogProps) {
  const { open, altText, onClose, onSave } = props;
  const { t } = useTranslation();

  const [draft, setDraft] = useState(altText ?? "");
  const [decorative, setDecorative] = useState(altText === "");
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraft(altText ?? "");
      setDecorative(altText === "");
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      onSubmit={() => {
        onSave(decorative ? "" : draft.trim() || undefined);
        onClose();
      }}
    >
      <DialogHeader title={t("notes.image-node.alt-text", "Alt Text")} />
      <DialogBody>
        <Stack gap="4">
          <DialogDescription>
            {t(
              "notes.image-node.alt-text-description",
              'Alt text is used for screen readers and search engines to better understand the content of your image. For example, "A burly woman with a longsword and tattoos", or "An androgynous scoundrel with a laser pistol"',
            )}
          </DialogDescription>
          <TextField
            label={t("notes.image-node.alt-text", "Alt Text")}
            value={decorative ? "" : draft}
            onValueChange={setDraft}
            disabled={decorative}
          />
          <Checkbox
            label={t("notes.image-node.decorative", "Decorative image")}
            description={t(
              "notes.image-node.decorative-description",
              "Screen readers skip it.",
            )}
            checked={decorative}
            onCheckedChange={setDecorative}
          />
        </Stack>
      </DialogBody>
      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button variant="primary" type="submit">
          {t("common.save", "Save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
