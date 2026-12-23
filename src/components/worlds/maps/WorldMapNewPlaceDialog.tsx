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
import { DiceFiveIcon } from "ui/icons";

import { useSetAnnouncement } from "stores/appState.store";
import { useWorldCategoriesStore } from "stores/worldCategories.store";

import {
  getWorldEntryNameGenerator,
  rollWorldEntryName,
} from "lib/worldEntryNames";

import { useNewWorldEntryRandomizer } from "../entries/useNewWorldEntryRandomizer";
import { useWorldOracleRoller } from "../entries/useWorldOracleRoller";

export interface WorldMapNewPlaceValue {
  fieldId: string;
  value: string | string[];
}

export interface WorldMapNewPlaceDialogProps {
  worldId: string;
  categoryId: string;
  locationType: string | null;
  /** The Location Type field, which the place is made with. */
  locationTypeFieldId: string | null;
  /** The entry the place is made inside. */
  parentEntryId: string;
  /**
   * Resolves once the place is made with the name and any rolled field
   * values; rejects to keep the dialog open.
   */
  onCreate: (name: string, values: WorldMapNewPlaceValue[]) => Promise<void>;
  onClose: () => void;
}

// Names a new place before it is made and pinned where the map was tapped.
// Where the world's rules have names for the chosen Location Type, dice roll
// one, as on the entry's own page. Randomize makes the place at once with
// every field it can roll rolled and a name rolled from them, kept if one
// was typed; it is offered only where a name comes of every roll.
export function WorldMapNewPlaceDialog(props: WorldMapNewPlaceDialogProps) {
  const {
    worldId,
    categoryId,
    locationType,
    locationTypeFieldId,
    parentEntryId,
    onCreate,
    onClose,
  } = props;
  const { t } = useTranslation();
  const announce = useSetAnnouncement();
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

  const randomizer = useNewWorldEntryRandomizer({
    worldId,
    categoryId,
    parentEntryId,
    initialValues:
      locationType && locationTypeFieldId
        ? { [locationTypeFieldId]: locationType }
        : {},
  });

  // Resolves whether the place was made.
  const create = (newName: string, values: WorldMapNewPlaceValue[]) => {
    setBusy(true);
    return onCreate(newName, values).then(
      () => {
        onClose();
        return true;
      },
      () => {
        setBusy(false);
        return false;
      },
    );
  };

  const submit = () => {
    if (!trimmed || busy) return;
    void create(trimmed, []);
  };

  const randomize = () => {
    if (busy) return;
    const result = randomizer.randomize(trimmed);
    if (!result) {
      announce(
        t(
          "worlds.maps.pins.randomize-failed",
          "No name came of the rolls. Try again or type one.",
        ),
      );
      return;
    }
    create(
      result.name,
      result.rolls.map(({ field, value }) => ({ fieldId: field.id, value })),
    ).then((created) => {
      if (created) announce(result.announcement);
    });
  };

  const nameLabel = t("worlds.maps.pins.name", "Name");

  return (
    <Dialog
      open
      // Wide enough for Randomize, Cancel and Add place to share one row.
      size={randomizer.available ? "sm" : "xs"}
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
      <DialogActions
        start={
          randomizer.available && (
            <Button
              variant="ghost"
              disabled={busy}
              startIcon={<DiceFiveIcon />}
              onClick={randomize}
            >
              {t("worlds.maps.pins.randomize", "Randomize")}
            </Button>
          )
        }
      >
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
