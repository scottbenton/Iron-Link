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

import { useWorldMapsStore } from "stores/worldMaps.store";

import { IWorldMap } from "services/worldMaps.service";

// The database's limit on a map description.
const MAX_LENGTH = 4000;

export interface WorldMapDescriptionDialogProps {
  map: IWorldMap;
  onClose: () => void;
  onError: (cause: unknown) => void;
}

// Describes the map in words, for anyone who cannot see its painted terrain:
// screen readers read it with the map's name. Mount it to open it.
export function WorldMapDescriptionDialog(
  props: WorldMapDescriptionDialogProps,
) {
  const { map, onClose, onError } = props;
  const { t } = useTranslation();
  const updateMap = useWorldMapsStore((store) => store.updateMap);
  const [description, setDescription] = useState(map.description ?? "");
  const [saving, setSaving] = useState(false);
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  const save = () => {
    if (saving) return;
    setSaving(true);
    updateMap(map.entryId, { description: description.trim() || null })
      .then(onClose)
      .catch((cause) => {
        setSaving(false);
        onError(cause);
      });
  };

  return (
    <Dialog
      open
      size="md"
      onClose={() => !saving && onClose()}
      onSubmit={save}
      initialFocus={fieldRef}
    >
      <DialogHeader
        title={t("worlds.maps.description.title", "Describe the map")}
      />
      <DialogBody>
        <TextArea
          ref={fieldRef}
          label={t("worlds.maps.description.label", "Description")}
          description={t(
            "worlds.maps.description.help",
            "Say what the map shows, such as its regions and how they connect, for anyone who cannot see it. Screen readers read it with the map.",
          )}
          value={description}
          onValueChange={setDescription}
          maxLength={MAX_LENGTH}
          minRows={4}
          disabled={saving}
        />
      </DialogBody>
      <DialogActions>
        <Button variant="ghost" disabled={saving} onClick={onClose}>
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
