import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useSetAnnouncement } from "stores/appState.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import {
  getWorldFieldRollTarget,
  rollWorldFieldValue,
} from "lib/worldOracleRoll";

import { IWorldEntry } from "services/worldEntries.service";

import { useResolvedWorldEntryFields } from "./useResolvedWorldEntryFields";
import { useWorldOracleRoller } from "./useWorldOracleRoller";
import { hasWorldEntryFieldValue } from "./worldEntryFieldValue";
import {
  WorldEntryRollResult,
  getWorldEntryRollAnnouncement,
} from "./worldEntryRollAnnouncement";

// Fills every empty field the entry can roll, and never touches one that
// holds a value, then reads out what each got in one message. `available` is
// false while there is no such field.
export function useWorldEntryRollEmpty(
  entry: IWorldEntry,
  onError: (cause: unknown) => void,
) {
  const { fields, values, entries } = useResolvedWorldEntryFields(entry);
  const { catalog, lookup } = useWorldOracleRoller(entry.worldId);
  const setFieldValue = useWorldEntriesStore((store) => store.setFieldValue);
  const [rolling, setRolling] = useState(false);
  const { t } = useTranslation();
  const announce = useSetAnnouncement();

  const empty = fields.filter(
    (field) =>
      getWorldFieldRollTarget(field, catalog) &&
      !hasWorldEntryFieldValue(field, values[field.id], entries),
  );

  const roll = async () => {
    setRolling(true);
    const results: WorldEntryRollResult[] = [];
    try {
      await Promise.all(
        empty.map((field) => {
          const value = rollWorldFieldValue(field, null, catalog, lookup);
          if (!value) return undefined;
          results.push({ field: field.label, value });
          return setFieldValue(entry.id, entry.worldId, field.id, value);
        }),
      );
      announce(
        results.length
          ? getWorldEntryRollAnnouncement(t, results)
          : t("worlds.entries.roll-empty-none", "No fields rolled"),
      );
    } catch (cause) {
      onError(cause);
    } finally {
      setRolling(false);
    }
  };

  return {
    available: empty.length > 0,
    rolling,
    roll: () => {
      roll().catch(onError);
    },
  };
}
