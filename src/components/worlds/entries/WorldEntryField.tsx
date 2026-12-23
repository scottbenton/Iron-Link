import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { Stack } from "ui/primitives";

import { useSetAnnouncement } from "stores/appState.store";
import {
  isEmptyWorldFieldValue,
  useWorldEntriesStore,
} from "stores/worldEntries.store";

import {
  type ResolvedWorldFieldDefinition,
  getWorldFieldKind,
} from "lib/worldFieldRules";
import {
  getWorldFieldRollTarget,
  rollWorldFieldValue,
} from "lib/worldOracleRoll";

import type { IWorldEntry } from "services/worldEntries.service";
import type {
  IWorldEntryFieldValue,
  WorldFieldValue,
} from "services/worldEntryFieldValues.service";

import { getEditorErrorMessage } from "../categories/categoryEditor.utils";
import type { WorldNavigation } from "../worldNavigation";
import { WorldEntryLinkedEntryField } from "./WorldEntryLinkedEntryField";
import { WorldEntryOptionListField } from "./WorldEntryOptionListField";
import { WorldEntryTextField } from "./WorldEntryTextField";
import { useWorldFieldDraft } from "./useWorldFieldDraft";
import { useWorldOracleRoller } from "./useWorldOracleRoller";
import { getWorldEntryRollAnnouncement } from "./worldEntryRollAnnouncement";

// One field of an entry, with the input its kind needs. An emptied field
// deletes its value rather than storing a blank one.
export function WorldEntryField(props: {
  entry: IWorldEntry;
  field: ResolvedWorldFieldDefinition;
  value: IWorldEntryFieldValue | undefined;
  canEdit: boolean;
  navigation: WorldNavigation;
}) {
  const { entry, field, value, canEdit, navigation } = props;
  const { t } = useTranslation();
  const announce = useSetAnnouncement();
  const setFieldValue = useWorldEntriesStore((store) => store.setFieldValue);
  const deleteFieldValue = useWorldEntriesStore(
    (store) => store.deleteFieldValue,
  );
  const draftFieldValue = useWorldEntriesStore(
    (store) => store.draftFieldValue,
  );
  const [error, setError] = useState<string>();

  const showError = useCallback(
    (cause: unknown) => setError(getEditorErrorMessage(cause)),
    [],
  );
  const send = useCallback(
    (next: WorldFieldValue | null) => {
      setError(undefined);
      return (
        isEmptyWorldFieldValue(next)
          ? deleteFieldValue(entry.id, field.id)
          : setFieldValue(entry.id, entry.worldId, field.id, next)
      ).catch((cause) => {
        showError(cause);
        throw cause;
      });
    },
    [
      entry.id,
      entry.worldId,
      field.id,
      setFieldValue,
      deleteFieldValue,
      showError,
    ],
  );
  // Linked entries save at once; the draft shows them until the save lands.
  const save = useCallback(
    (next: WorldFieldValue | null) => {
      draftFieldValue(entry.id, entry.worldId, field.id, next);
      send(next).catch(() => {});
    },
    [draftFieldValue, entry.id, entry.worldId, field.id, send],
  );
  // Text and option fields, the ones that roll, save after a pause.
  const change = useWorldFieldDraft(entry, field.id, send);
  const shown = value?.value ?? null;

  const { catalog, lookup } = useWorldOracleRoller(entry.worldId);
  const rollable = canEdit && !!getWorldFieldRollTarget(field, catalog);
  // Rolls the field's oracle and reads out what it gave.
  const roll = () => {
    const rolled = rollWorldFieldValue(field, shown, catalog, lookup);
    if (rolled)
      announce(
        getWorldEntryRollAnnouncement(t, [
          { field: field.label, value: rolled },
        ]),
      );
    return rolled;
  };

  let input;
  switch (getWorldFieldKind(field)) {
    case "text":
      input = (
        <WorldEntryTextField
          field={field}
          value={typeof shown === "string" ? shown : ""}
          canEdit={canEdit}
          onSave={(next) => change(next || null)}
          roll={
            rollable
              ? () => {
                  const rolled = roll();
                  return typeof rolled === "string" ? rolled : undefined;
                }
              : undefined
          }
        />
      );
      break;
    case "optionList":
      input = (
        <WorldEntryOptionListField
          field={field}
          value={shown ?? undefined}
          canEdit={canEdit}
          onSave={change}
          onRoll={
            rollable
              ? () => {
                  const rolled = roll();
                  if (rolled) change(rolled);
                  else
                    setError(
                      t(
                        "worlds.entries.roll-no-option",
                        "The oracle didn't give one of this list's options. Try again or pick one.",
                      ),
                    );
                }
              : undefined
          }
        />
      );
      break;
    case "linkedEntry":
      input = (
        <WorldEntryLinkedEntryField
          entry={entry}
          field={field}
          value={value?.value}
          canEdit={canEdit}
          navigation={navigation}
          onSave={save}
          onError={showError}
        />
      );
      break;
  }

  return (
    <Stack gap="2">
      {input}
      {error && (
        <Alert role="alert" tone="danger" onClose={() => setError(undefined)}>
          {error}
        </Alert>
      )}
    </Stack>
  );
}
