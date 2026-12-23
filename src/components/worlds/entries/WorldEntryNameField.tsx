import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { useHeadingComponent } from "ui/components/HeadingOffset";
import { Text } from "ui/components/Text";
import { TitleField } from "ui/components/TitleField";
import { OracleRollButton } from "ui/game/OracleTextField";

import { useDebouncedSync } from "hooks/useDebouncedSync";

import { useSetAnnouncement } from "stores/appState.store";
import {
  useSavedWorldEntryName,
  useWorldEntriesStore,
} from "stores/worldEntries.store";

import {
  getWorldEntryNameGenerator,
  rollWorldEntryName,
} from "lib/worldEntryNames";

import { IWorldEntry } from "services/worldEntries.service";

import { useResolvedWorldEntryFields } from "./useResolvedWorldEntryFields";
import { useWorldOracleRoller } from "./useWorldOracleRoller";
import { getWorldEntryRollAnnouncement } from "./worldEntryRollAnnouncement";

// The entry's heading. Editors rename it in place; the name saves after a
// pause, like the world name, and a blank name is never saved. The new name
// shows elsewhere (breadcrumbs, tabs, lists) as it is typed. Where the
// world's rules have names for this kind of entry, dice roll one.
export function WorldEntryNameField(props: {
  entry: IWorldEntry;
  canEdit: boolean;
}) {
  const { entry, canEdit } = props;
  const { id: entryId, name } = entry;
  const { t } = useTranslation();
  const announce = useSetAnnouncement();
  const { lookup } = useWorldOracleRoller(entry.worldId);
  const { fields, values } = useResolvedWorldEntryFields(entry);
  const nameGenerator = canEdit
    ? getWorldEntryNameGenerator(
        new Set(fields.map((field) => field.key)),
        (key) => {
          const field = fields.find((candidate) => candidate.key === key);
          const value = field && values[field.id]?.value;
          return typeof value === "string" ? value : undefined;
        },
        lookup,
      )
    : undefined;
  const rollLabel = t("worlds.entries.roll-name", "Roll a name");
  const updateEntry = useWorldEntriesStore((store) => store.updateEntry);
  const draftEntryName = useWorldEntriesStore((store) => store.draftEntryName);
  const savedName = useSavedWorldEntryName(entryId) ?? name;
  const focusRequested = useWorldEntriesStore(
    (store) => store.focusNameEntryId === entryId,
  );
  const requestNameFocus = useWorldEntriesStore(
    (store) => store.requestNameFocus,
  );
  const headingComponent = useHeadingComponent(1);
  const inputRef = useRef<HTMLInputElement>(null);
  // A just-created entry opens with its placeholder name selected.
  useEffect(() => {
    if (!focusRequested || !canEdit || !inputRef.current) return;
    inputRef.current.focus();
    inputRef.current.select();
    requestNameFocus(null);
  }, [focusRequested, canEdit, requestNameFocus]);

  const persistName = useCallback(
    (newName: string) => {
      const trimmedName = newName.trim();
      if (!trimmedName || trimmedName === savedName) return;
      updateEntry(entryId, { name: trimmedName }).catch(() => {});
    },
    [entryId, savedName, updateEntry],
  );
  const [value, setDebouncedValue] = useDebouncedSync(persistName, savedName);
  const setValue = (next: string) => {
    setDebouncedValue(next);
    draftEntryName(entryId, next);
  };
  const blank = canEdit && !value.trim();

  if (!canEdit) {
    return (
      <Text
        as={headingComponent}
        variant="h1"
        css={{ flex: "1 1 auto", minWidth: 0, overflowWrap: "anywhere" }}
      >
        {name}
      </Text>
    );
  }

  return (
    <TitleField
      ref={inputRef}
      as={headingComponent}
      value={value}
      onValueChange={setValue}
      aria-label={t("worlds.entries.name", "Name")}
      error={
        blank
          ? t("worlds.entries.name-required", "An entry needs a name.")
          : undefined
      }
      endAdornment={
        nameGenerator && (
          <OracleRollButton
            label={rollLabel}
            onRoll={() => {
              const rolled = rollWorldEntryName(nameGenerator, lookup);
              if (!rolled) return;
              setValue(rolled);
              announce(
                getWorldEntryRollAnnouncement(t, [
                  {
                    field: t("worlds.entries.name", "Name"),
                    value: rolled,
                  },
                ]),
              );
            }}
          />
        )
      }
      css={{ flex: "1 1 auto" }}
    />
  );
}
