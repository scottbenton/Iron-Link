// @vitest-environment node
import type { Datasworn } from "@datasworn-community/core";
import { describe, expect, it, vi } from "vitest";

import type { IWorldFieldDefinition } from "services/worldFieldDefinitions.service";
import { WorldFieldType } from "services/worldFieldDefinitions.service";

import { computeEffectivePlayset } from "../effectivePlayset";
import { buildWorldOracleCatalog } from "../worldOracleCatalog";
import {
  getCategoryBoundFields,
  getEntryBoundFields,
  getWorldReferenceRules,
} from "../worldReference";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

function pkg(id: string): Datasworn.RulesPackage {
  return {
    _id: id,
    title: id,
    type: "ruleset",
    oracles: {
      names: {
        _id: `oracle_collection:${id}/names`,
        name: "Names",
        type: "oracle_collection",
        contents: {
          given: {
            _id: `oracle_rollable:${id}/names/given`,
            name: "Given",
            type: "oracle_rollable",
          },
          family: {
            _id: `oracle_rollable:${id}/names/family`,
            name: "Family",
            type: "oracle_rollable",
          },
        },
      },
    },
  } as unknown as Datasworn.RulesPackage;
}

describe("getWorldReferenceRules", () => {
  it("keeps the playset's packages and excludes oracles no game includes", () => {
    const playset = computeEffectivePlayset([
      {
        rulesets: { base: true },
        expansions: {},
        playset: {
          excludes: { oracles: { "oracle_rollable:base/names/family": true } },
        },
      },
    ]);
    // "bound" is loaded only because a stored binding points at it.
    const catalog = buildWorldOracleCatalog(
      { base: pkg("base"), bound: pkg("bound") },
      playset,
    );

    const rules = getWorldReferenceRules(catalog);

    expect(Object.keys(rules.tree)).toEqual(["base"]);
    expect(rules.playset).toEqual({
      excludes: { oracles: { "oracle_rollable:base/names/family": true } },
    });
  });

  it("excludes nothing when every oracle is included", () => {
    const catalog = buildWorldOracleCatalog(
      { base: pkg("base") },
      computeEffectivePlayset([], ["base"]),
    );
    expect(getWorldReferenceRules(catalog).playset).toEqual({});
  });
});

function field(
  overrides: Partial<IWorldFieldDefinition> & { id: string },
): IWorldFieldDefinition {
  return {
    categoryId: "npcs",
    worldId: "world",
    key: overrides.id,
    label: overrides.id,
    type: WorldFieldType.Text,
    binding: null,
    gmOnly: false,
    sortOrder: 0,
    configuration: {
      version: 1,
      suggestions: [],
      helpText: "",
      visible: true,
      rules: [],
    },
    ...overrides,
  };
}

const binding = (oracleId: string) => ({
  packageId: "base",
  oracleId,
  resolvedOracleId: oracleId,
});

const configuration = (
  rules: IWorldFieldDefinition["configuration"]["rules"],
  visible = true,
): IWorldFieldDefinition["configuration"] => ({
  version: 1,
  suggestions: [],
  helpText: "",
  visible,
  rules,
});

const isDesert = {
  source: "entry" as const,
  fieldId: "type",
  operator: "equals" as const,
  value: "desert",
};

const fields = [
  field({
    id: "role",
    label: "Role",
    sortOrder: 2,
    binding: binding("role"),
  }),
  // A table per planet type, picked by rules; one rule hides the field.
  field({
    id: "atmosphere",
    label: "Atmosphere",
    sortOrder: 1,
    binding: binding("default"),
    configuration: configuration([
      { conditions: [isDesert], label: "Air", binding: binding("desert") },
      {
        conditions: [{ ...isDesert, value: "furnace" }],
        binding: binding("furnace"),
      },
      { conditions: [{ ...isDesert, value: "vital" }], binding: null },
      {
        conditions: [{ ...isDesert, value: "rogue" }],
        visible: false,
        binding: binding("rogue"),
      },
      {
        conditions: [{ ...isDesert, value: "jungle" }],
        binding: binding("desert"),
      },
    ]),
  }),
  field({
    id: "secret",
    label: "Secret",
    sortOrder: 4,
    gmOnly: true,
    binding: binding("secret"),
  }),
  // Hidden unless a rule shows it.
  field({
    id: "hidden",
    label: "Hidden",
    sortOrder: 5,
    binding: binding("hidden-default"),
    configuration: configuration(
      [{ conditions: [isDesert], visible: true, binding: binding("shown") }],
      false,
    ),
  }),
  field({ id: "notes", label: "Notes", sortOrder: 6 }),
  field({
    id: "other",
    categoryId: "places",
    binding: binding("place"),
  }),
];

describe("getCategoryBoundFields", () => {
  it("lists each field once, in field order, with every oracle it can roll", () => {
    expect(getCategoryBoundFields(fields, "npcs", false)).toEqual([
      {
        fieldId: "atmosphere",
        label: "Atmosphere",
        oracleIds: ["default", "desert", "furnace"],
      },
      { fieldId: "role", label: "Role", oracleIds: ["role"] },
      { fieldId: "hidden", label: "Hidden", oracleIds: ["shown"] },
    ]);
  });

  it("includes Guide-only fields for Guides", () => {
    expect(
      getCategoryBoundFields(fields, "npcs", true).map(
        ({ fieldId }) => fieldId,
      ),
    ).toEqual(["atmosphere", "role", "secret", "hidden"]);
  });
});

describe("getEntryBoundFields", () => {
  const snapshot = (type: string) => ({
    entry: { id: "planet", parentId: null, values: { type } },
    entries: {},
  });

  it("lists the oracle each field rolls for the entry, under its label", () => {
    expect(
      getEntryBoundFields(fields, "npcs", false, snapshot("desert")),
    ).toEqual([
      { fieldId: "atmosphere", label: "Air", oracleIds: ["desert"] },
      { fieldId: "role", label: "Role", oracleIds: ["role"] },
      { fieldId: "hidden", label: "Hidden", oracleIds: ["shown"] },
    ]);
  });

  it("leaves out fields that roll nothing or a rule hides", () => {
    const ids = (type: string) =>
      getEntryBoundFields(fields, "npcs", false, snapshot(type)).map(
        ({ fieldId }) => fieldId,
      );
    expect(ids("vital")).toEqual(["role"]);
    expect(ids("rogue")).toEqual(["role"]);
  });
});
