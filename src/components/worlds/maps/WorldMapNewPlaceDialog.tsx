import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { TextField } from "ui/components/TextField";
import { OracleTextField } from "ui/game/OracleTextField";

import { useWorldCategoriesStore } from "stores/worldCategories.store";

import {
  getWorldEntryNameGenerator,
  rollWorldEntryName,
} from "lib/worldEntryNames";

import { useWorldOracleRoller } from "../entries/useWorldOracleRoller";

export interface WorldMapNewPlaceDialogProps {
  worldId: string;
  categoryId: string;
  locationType: string | null;
  /** Resolves once the place is made; rejects to keep the dialog open. */
  onCreate: (name: string) => Promise<void>;
  onClose: () => void;
}

// Names a new place before it is made and pinned where the map was tapped.
// Where the world's rules have names for the chosen Location Type, dice roll
// one, as on the entry's own page.
export function WorldMapNewPlaceDialog(props: WorldMapNewPlaceDialogProps) {
  const { worldId, categoryId, locationType, onCreate, onClose } = props;
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const trimmed = name.trim();
  const { lookup } = useWorldOracleRoller(worldId);
  const fieldKeys = useWorldCategoriesStore((store) =>
    Object.values(store.fieldDefinitions)
      .filter((field) => field.categoryId === categoryId)
      .map((field) => field.key)
      .join(" "),
  );
  const nameGenerator = getWorldEntryNameGenerator(
    new Set(fieldKeys.split(" ")),
    (key) => (key === "locationType" ? (locationType ?? undefined) : undefined),
    lookup,
  );

  const submit = () => {
    if (!trimmed || busy) return;
    setBusy(true);
    onCreate(trimmed)
      .then(onClose)
      .catch(() => setBusy(false));
  };

  const nameLabel = t("worlds.maps.pins.name", "Name");

  return (
    <Dialog
      open
      size="xs"
      onClose={() => !busy && onClose()}
      onSubmit={submit}
      initialFocus={nameRef}
    >
      <DialogHeader
        title={
          locationType
            ? t("worlds.maps.pins.new-place-of-type", "New {{type}}", {
                type: locationType,
              })
            : t("worlds.maps.pins.new", "New place")
        }
      />
      <DialogBody>
        {nameGenerator ? (
          <OracleTextField
            ref={nameRef}
            label={nameLabel}
            oracleName={nameLabel}
            rollLabel={t("worlds.entries.roll-name", "Roll a name")}
            onRoll={() => rollWorldEntryName(nameGenerator, lookup)}
            value={name}
            onValueChange={setName}
            disabled={busy}
          />
        ) : (
          <TextField
            ref={nameRef}
            label={nameLabel}
            value={name}
            onValueChange={setName}
            disabled={busy}
          />
        )}
      </DialogBody>
      <DialogActions>
        <Button variant="ghost" disabled={busy} onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={!trimmed}
          loading={busy}
          loadingLabel={t("worlds.maps.pins.adding", "Adding place")}
        >
          {t("worlds.maps.pins.add", "Add place")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
