import { createWorldFieldConfiguration } from "lib/worldFieldRules";

import { IWorldCategory } from "services/worldCategories.service";
import {
  IWorldFieldDefinition,
  WorldFieldType,
} from "services/worldFieldDefinitions.service";

export const category: IWorldCategory = {
  id: "category-1",
  worldId: "world-1",
  name: "Locations",
  icon: null,
  sortOrder: 0,
  supportsHierarchy: true,
  supportsMap: false,
  supportsBonds: false,
  subtitleFieldDefinitionId: null,
};

export function field(
  overrides: Partial<IWorldFieldDefinition> = {},
): IWorldFieldDefinition {
  return {
    id: "aaaaaaaa-0000-4000-8000-000000000000",
    categoryId: category.id,
    worldId: category.worldId,
    key: "existing-key",
    label: "Description",
    type: WorldFieldType.Text,
    binding: null,
    gmOnly: false,
    sortOrder: 0,
    configuration: createWorldFieldConfiguration(),
    ...overrides,
  };
}

export function translate(
  _key: string,
  fallback: string,
  options?: Record<string, unknown>,
) {
  // Mirrors i18next's English plural fallback.
  const one = options?.count === 1 ? options.defaultValue_one : undefined;
  // A `list` value is joined with commas.
  return (typeof one === "string" ? one : fallback).replace(
    /{{(\w+)(?:, list)?}}/g,
    (_, key: string) => {
      const value = options?.[key];
      return Array.isArray(value) ? value.join(", ") : String(value ?? "");
    },
  );
}

export function optionList(
  overrides: Partial<IWorldFieldDefinition> = {},
  configuration: Partial<IWorldFieldDefinition["configuration"]> = {},
): IWorldFieldDefinition {
  return field({
    type: WorldFieldType.Select,
    configuration: createWorldFieldConfiguration({
      multiple: false,
      allowOther: true,
      ...configuration,
    }),
    ...overrides,
  });
}

export function linkedEntry(
  targetCategoryId: string,
  overrides: Partial<IWorldFieldDefinition> = {},
  configuration: Partial<IWorldFieldDefinition["configuration"]> = {},
): IWorldFieldDefinition {
  return field({
    type: WorldFieldType.Select,
    configuration: createWorldFieldConfiguration({
      targetCategoryId,
      multiple: false,
      allowOther: false,
      ...configuration,
    }),
    ...overrides,
  });
}
