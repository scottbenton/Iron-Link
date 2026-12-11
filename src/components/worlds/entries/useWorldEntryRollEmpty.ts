import { useState } from "react";

import { useWorldEntriesStore } from "stores/worldEntries.store";

import {
  getWorldFieldRollTarget,
  rollWorldFieldValue,
} from "lib/worldOracleRoll";

import { IWorldEntry } from "services/worldEntries.service";

import { useResolvedWorldEntryFields } from "./useResolvedWorldEntryFields";
import { useWorldOracleRoller } from "./useWorldOracleRoller";
import { hasWorldEntryFieldValue } from "./worldEntryFieldValue";

// Fills every empty field the entry can roll, and never touches one that
// holds a value. `available` is false while there is no such field.
export function useWorldEntryRollEmpty(
  entry: IWorldEntry,
  onError: (cause: unknown) => void,
) {
  const { fields, values, entries } = useResolvedWorldEntryFields(entry);
  const { catalog, lookup } = useWorldOracleRoller(entry.worldId);
  const setFieldValue = useWorldEntriesStore((store) => store.setFieldValue);
  const [rolling, setRolling] = useState(false);

  const empty = fields.filter(
    (field) =>
      getWorldFieldRollTarget(field, catalog) &&
      !hasWorldEntryFieldValue(field, values[field.id], entries),
  );

  const roll = async () => {
    setRolling(true);
    try {
      await Promise.all(
        empty.map((field) => {
          const value = rollWorldFieldValue(field, null, catalog, lookup);
          return value
            ? setFieldValue(entry.id, entry.worldId, field.id, value)
            : undefined;
        }),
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
