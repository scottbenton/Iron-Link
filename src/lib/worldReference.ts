import type { Datasworn } from "@datasworn-community/core";

import type { PlaysetConfig } from "repositories/game.repository";

import type { IWorldFieldDefinition } from "services/worldFieldDefinitions.service";

import {
  type WorldFieldSnapshot,
  normalizeWorldFieldConfiguration,
  resolveFieldDefinition,
} from "./worldFieldRules";
import type { WorldOracleCatalog } from "./worldOracleCatalog";

export interface WorldReferenceRules {
  tree: Record<string, Datasworn.RulesPackage>;
  playset: PlaysetConfig;
}

// The rules a world's Reference sidebar browses: the packages of the world's
// effective playset, with every oracle no linked game includes excluded, so
// the sidebar offers what the world's fields can roll. Packages the catalog
// loaded only for stored bindings or "all packages" are left out.
export function getWorldReferenceRules(
  catalog: WorldOracleCatalog,
): WorldReferenceRules {
  const { effectivePlayset } = catalog;
  const tree = Object.fromEntries(
    Object.entries(catalog.tree).filter(([packageId]) =>
      effectivePlayset.packageIds.includes(packageId),
    ),
  );
  const oracles: Record<string, boolean> = {};
  catalog.choices.forEach((choice) => {
    if (
      tree[choice.packageId] &&
      !effectivePlayset.isOracleIncluded(choice.packageId, choice.id)
    ) {
      oracles[choice.id] = true;
    }
  });
  return {
    tree,
    playset: Object.keys(oracles).length > 0 ? { excludes: { oracles } } : {},
  };
}

// A field that rolls oracles, as the Reference sidebar lists it: its label and
// each oracle it can roll, once, in the order its rules give them.
export interface WorldBoundField {
  fieldId: string;
  label: string;
  oracleIds: string[];
}

// The fields a category or entry shows, in field order. Guide-only fields
// count only for Guides, as only they see them.
function getCategoryFields(
  fieldDefinitions: IWorldFieldDefinition[],
  categoryId: string,
  isGuide: boolean,
) {
  return fieldDefinitions
    .filter(
      (field) => field.categoryId === categoryId && (isGuide || !field.gmOnly),
    )
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

// Every oracle a category's fields can roll, grouped by field: the field's
// own and each rule's, as resolveFieldDefinition would give them, leaving out
// any a rule hides the field for. A field that rolls nothing is left out.
export function getCategoryBoundFields(
  fieldDefinitions: IWorldFieldDefinition[],
  categoryId: string,
  isGuide: boolean,
): WorldBoundField[] {
  return getCategoryFields(fieldDefinitions, categoryId, isGuide).flatMap(
    (field) => {
      const configuration = normalizeWorldFieldConfiguration(
        field.configuration,
        field.type,
      );
      const outcomes = [
        { visible: configuration.visible, binding: field.binding },
        ...configuration.rules.map((rule) => ({
          visible: rule.visible ?? configuration.visible,
          binding: rule.binding === undefined ? field.binding : rule.binding,
        })),
      ];
      const oracleIds = [
        ...new Set(
          outcomes.flatMap(({ visible, binding }) =>
            visible && binding ? [binding.resolvedOracleId] : [],
          ),
        ),
      ];
      return oracleIds.length > 0
        ? [{ fieldId: field.id, label: field.label, oracleIds }]
        : [];
    },
  );
}

// The oracle each of an entry's fields rolls for it, resolved by the same
// rules as the entry's page, under the label the entry shows. Fields a rule
// hides, or that roll nothing for this entry, are left out.
export function getEntryBoundFields(
  fieldDefinitions: IWorldFieldDefinition[],
  categoryId: string,
  isGuide: boolean,
  snapshot: WorldFieldSnapshot,
): WorldBoundField[] {
  return getCategoryFields(fieldDefinitions, categoryId, isGuide).flatMap(
    (definition) => {
      const field = resolveFieldDefinition(definition, snapshot);
      return field.visible && field.binding
        ? [
            {
              fieldId: field.id,
              label: field.label,
              oracleIds: [field.binding.resolvedOracleId],
            },
          ]
        : [];
    },
  );
}
