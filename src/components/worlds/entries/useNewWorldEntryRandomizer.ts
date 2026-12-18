import { useTranslation } from "react-i18next";

import {
  canRollWorldEntryNameAfterFields,
  getWorldEntryNameGenerator,
  rollWorldEntryName,
} from "lib/worldEntryNames";
import {
  type WorldFieldSnapshot,
  resolveFieldDefinition,
} from "lib/worldFieldRules";
import { getWorldFieldValueOutcomes } from "lib/worldOracleRoll";

import {
  type WorldEntryEmptyFieldRoll,
  rollWorldEntryEmptyFields,
} from "./rollWorldEntryEmptyFields";
import { useResolvedWorldEntryFields } from "./useResolvedWorldEntryFields";
import { useWorldOracleRoller } from "./useWorldOracleRoller";
import {
  type WorldEntryRollResult,
  getWorldEntryRollAnnouncement,
} from "./worldEntryRollAnnouncement";

export interface NewWorldEntryRandomization {
  name: string;
  rolls: WorldEntryEmptyFieldRoll[];
  // What was rolled, name first, read out as one message.
  announcement: string;
}

const NEW_ENTRY_ID = "new-world-entry";
const ATTEMPTS = 3;

// Rolls a whole entry before it is made: every empty field it can roll, in
// passes, then a name from what they rolled. `available` is true only when a
// name can be rolled whatever those fields roll, so it never depends on
// luck. `initialValues`, by field ID, are values the entry will be made
// with, such as the Location Type a map tool chose. A typed name is kept.
export function useNewWorldEntryRandomizer(options: {
  worldId: string;
  categoryId: string;
  parentEntryId: string | null;
  initialValues: Readonly<Record<string, string>>;
}) {
  const { worldId, categoryId, parentEntryId, initialValues } = options;
  const { t } = useTranslation();
  const { catalog, lookup } = useWorldOracleRoller(worldId);
  const { definitions, snapshot } = useResolvedWorldEntryFields({
    id: NEW_ENTRY_ID,
    parentEntryId,
    categoryId,
  });
  const fieldKeys = new Set(definitions.map((definition) => definition.key));

  const snapshotWith = (
    values: Readonly<Record<string, string>>,
  ): WorldFieldSnapshot => {
    const entry = { ...snapshot.entry, values };
    return { entry, entries: { ...snapshot.entries, [entry.id]: entry } };
  };
  const byKey = (values: Readonly<Record<string, string>>) =>
    Object.fromEntries(
      definitions.flatMap((definition) =>
        definition.id in values
          ? [[definition.key, values[definition.id]] as const]
          : [],
      ),
    );
  const byId = (values: Readonly<Record<string, string>>) =>
    Object.fromEntries(
      definitions.flatMap((definition) =>
        definition.key in values
          ? [[definition.id, values[definition.key]] as const]
          : [],
      ),
    );

  const available =
    !!catalog &&
    canRollWorldEntryNameAfterFields(
      fieldKeys,
      byKey(initialValues),
      (key, values) => {
        const definition = definitions.find(
          (candidate) => candidate.key === key,
        );
        if (!definition) return undefined;
        const field = resolveFieldDefinition(
          definition,
          snapshotWith(byId(values)),
        );
        return field.visible
          ? getWorldFieldValueOutcomes(field, catalog, lookup)
          : undefined;
      },
      lookup,
    );

  const rollOnce = (typedName: string) => {
    const rolls = rollWorldEntryEmptyFields({
      definitions,
      snapshot: snapshotWith(initialValues),
      isFilled: (field) => !!initialValues[field.id],
      catalog,
      lookup,
    });
    const values: Record<string, string> = byKey(initialValues);
    for (const { field, value } of rolls) {
      if (typeof value === "string") values[field.key] = value;
    }
    const generator = getWorldEntryNameGenerator(
      fieldKeys,
      (key) => values[key],
      lookup,
    );
    const name =
      typedName || (generator && rollWorldEntryName(generator, lookup));
    return name ? { name, rolls } : undefined;
  };

  // Undefined when no name came of a few tries, which only a strict option
  // list that keeps rolling results outside its options can cause.
  const randomize = (
    typedName: string,
  ): NewWorldEntryRandomization | undefined => {
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      const result = rollOnce(typedName);
      if (!result) continue;
      const results: WorldEntryRollResult[] = [
        { field: t("worlds.entries.name", "Name"), value: result.name },
        ...result.rolls.map(({ field, value }) => ({
          field: field.label,
          value,
        })),
      ];
      return {
        ...result,
        announcement: getWorldEntryRollAnnouncement(t, results),
      };
    }
    return undefined;
  };

  return { available, randomize };
}
