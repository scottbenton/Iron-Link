import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { TextArea } from "ui/components/TextArea";
import { Stack } from "ui/primitives";

export interface WorldCustomTruthDialogProps {
  truthName: string;
  initialDescription: string;
  initialQuestStarter: string;
  onClose: () => void;
  /** Resolves once saved; rejects (having said why) to keep the dialog open. */
  onSave: (description: string, questStarter: string) => Promise<void>;
}

// Writes a truth of the Guides' own: a description everyone reads and a
// quest starter only Guides read. Mount it to open it.
export function WorldCustomTruthDialog(props: WorldCustomTruthDialogProps) {
  const {
    truthName,
    initialDescription,
    initialQuestStarter,
    onClose,
    onSave,
  } = props;
  const { t } = useTranslation();
  const [description, setDescription] = useState(initialDescription);
  const [questStarter, setQuestStarter] = useState(initialQuestStarter);
  const [saving, setSaving] = useState(false);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async () => {
    if (!description.trim() || saving) return;
    setSaving(true);
    try {
      await onSave(description.trim(), questStarter.trim());
      onClose();
    } catch {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      size="md"
      onSubmit={handleSubmit}
      initialFocus={descriptionRef}
    >
      <DialogHeader
        title={t(
          "worlds.truths.write-named",
          "Write your own truth: {{name}}",
          {
            name: truthName,
          },
        )}
      />
      <DialogBody>
        <Stack gap="4">
          <TextArea
            ref={descriptionRef}
            label={t("worlds.truths.description", "Description")}
            description={t(
              "worlds.truths.description-helper",
              "Everyone in the world reads this.",
            )}
            value={description}
            onValueChange={setDescription}
            minRows={4}
            required
          />
          <TextArea
            label={t("worlds.truths.quest-starter", "Quest starter")}
            description={t(
              "worlds.truths.quest-starter-helper",
              "Guide only. Players never see this.",
            )}
            value={questStarter}
            onValueChange={setQuestStarter}
            minRows={3}
          />
        </Stack>
      </DialogBody>
      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={!description.trim()}
          loading={saving}
          loadingLabel={t("common.saving", "Saving")}
        >
          {t("common.save", "Save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
