import type { IWorldFieldDefinition } from "types/worldField.type";

import {
  type ResolvedWorldFieldDefinition,
  type WorldFieldSnapshot,
  resolveFieldDefinition,
} from "lib/worldFieldRules";
import type { WorldOracleCatalog } from "lib/worldOracleCatalog";
import {
  type WorldOracleLookup,
  getWorldFieldRollTarget,
  rollWorldFieldValue,
} from "lib/worldOracleRoll";

import type { WorldFieldValue } from "services/worldEntryFieldValues.service";

export interface WorldEntryEmptyFieldRoll {
  field: ResolvedWorldFieldDefinition;
  value: WorldFieldValue;
}

const MAX_PASSES = 5;

/**
 * Rolls an entry's empty fields in passes. Each pass resolves the fields'
 * rules against the values so far, so a field whose oracle comes from a rule
 * on another field rolls once that field has a value. Stops when a pass rolls
 * nothing new, or after a few passes. A field that holds a value is never
 * rolled.
 */
export function rollWorldEntryEmptyFields(options: {
  definitions: IWorldFieldDefinition[];
  snapshot: WorldFieldSnapshot;
  isFilled: (field: ResolvedWorldFieldDefinition) => boolean;
  catalog: WorldOracleCatalog | null;
  lookup: WorldOracleLookup;
}): WorldEntryEmptyFieldRoll[] {
  const { definitions, snapshot, isFilled, catalog, lookup } = options;
  const values = { ...snapshot.entry.values };
  const results: WorldEntryEmptyFieldRoll[] = [];
  const rolled = new Set<string>();
  // A field that failed to roll from an oracle is tried again only if a
  // later pass gives it another.
  const tried = new Set<string>();

  for (let pass = 0; pass < MAX_PASSES; pass++) {
    const entry = { ...snapshot.entry, values: { ...values } };
    const current: WorldFieldSnapshot = {
      entry,
      entries: { ...snapshot.entries, [entry.id]: entry },
    };
    let attempted = false;
    for (const definition of definitions) {
      if (rolled.has(definition.id)) continue;
      const field = resolveFieldDefinition(definition, current);
      if (!field.visible || isFilled(field)) continue;
      const target = getWorldFieldRollTarget(field, catalog);
      if (!target) continue;
      const attempt = `${field.id}\u0000${target}`;
      if (tried.has(attempt)) continue;
      tried.add(attempt);
      attempted = true;
      const value = rollWorldFieldValue(field, null, catalog, lookup);
      if (!value) continue;
      values[field.id] = value;
      rolled.add(field.id);
      results.push({ field, value });
    }
    if (!attempted) break;
  }
  return results;
}
