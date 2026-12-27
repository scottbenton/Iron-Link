import { Datasworn } from "@datasworn-community/core";
import starforged from "@datasworn-community/starforged/json/starforged.json";
import sunderedIsles from "@datasworn-community/sundered-isles/json/sundered_isles.json";
import { describe, expect, it } from "vitest";

import { useDataswornTreeStore } from "stores/dataswornTree.store";

import { RULESETS, loadRules } from "tests/datasworn/rulesets";

function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
}

describe("useDataswornTreeStore setActiveRules", () => {
  // Rules packages are shared module singletons that Immer freezes when they
  // enter the store, so building the store must never write to them.
  it("builds the store from frozen rules packages without mutating them", () => {
    const frozenTree = deepFreeze(
      JSON.parse(
        JSON.stringify({
          [starforged._id]: starforged,
          [sunderedIsles._id]: sunderedIsles,
        }),
      ),
    ) as Record<string, Datasworn.RulesPackage>;

    expect(() =>
      useDataswornTreeStore.getState().setActiveRules(frozenTree, {
        excludes: {
          assetCategories: { "asset_collection:starforged/path": true },
        },
      }),
    ).not.toThrow();

    const { assets, oracles } = useDataswornTreeStore.getState();
    expect(
      assets.assetCollectionMap["asset_collection:starforged/path"],
    ).toBeUndefined();
    expect(
      oracles.oracleRollableMap[
        "oracle_rollable:sundered_isles/character/name/given_name"
      ],
    ).toBeDefined();
  });

  it("applies a package after the expansions it depends on", () => {
    loadRules([...RULESETS.classic].reverse());

    const { activeRules, moves, oracles } = useDataswornTreeStore.getState();
    expect(Object.keys(activeRules).slice(-3)).toEqual([
      "classic",
      "delve",
      "lodestar",
    ]);
    // Delve and Lodestar both add tables here, Lodestar's on top of Delve's.
    const characterTables = Object.values(
      oracles.oracleCollectionMap["oracle_collection:classic/character"]
        .contents ?? {},
    ).map((oracle) => oracle._id.split(/[:/]/)[1]);
    expect([...new Set(characterTables)]).toEqual([
      "classic",
      "delve",
      "lodestar",
    ]);
    expect(moves.moveMap["move:classic/adventure/face_danger"]._id).toBe(
      "move:lodestar/adventure/face_danger",
    );
  });
});
