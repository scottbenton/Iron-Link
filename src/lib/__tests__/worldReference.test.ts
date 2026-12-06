// @vitest-environment node
import type { Datasworn } from "@datasworn-community/core";
import { describe, expect, it, vi } from "vitest";

import { computeEffectivePlayset } from "../effectivePlayset";
import { buildWorldOracleCatalog } from "../worldOracleCatalog";
import { getWorldReferenceRules } from "../worldReference";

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
