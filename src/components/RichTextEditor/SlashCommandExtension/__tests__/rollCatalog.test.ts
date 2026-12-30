import { describe, expect, it, vi } from "vitest";

import { useDataswornTreeStore } from "stores/dataswornTree.store";

import { askTheOracleCollection } from "data/askTheOracle";

import { RULESETS, loadRules } from "tests/datasworn/rulesets";

import { type RollEntry, buildRollCatalog } from "../rollCatalog";
import { searchRolls } from "../searchRolls";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("lib/audio.lib", () => ({}));

const [starforged, sunderedIsles] = RULESETS.starforged;

function getCatalog(packages: typeof RULESETS.starforged) {
  loadRules(packages);
  const { activeRules, moves, oracles } = useDataswornTreeStore.getState();
  return buildRollCatalog({
    tree: activeRules,
    ...moves,
    ...oracles,
    askTheOracle: askTheOracleCollection,
  });
}

const describeEntry = ({ name, path }: RollEntry) =>
  [...path, name].join(" > ");
const search = (entries: RollEntry[], query: string) =>
  searchRolls(entries, query).map(({ entry }) => describeEntry(entry));

describe("buildRollCatalog", () => {
  it("gives every move and oracle its own name and path in each ruleset", () => {
    [[starforged], ...Object.values(RULESETS)].forEach((packages) => {
      const { moves, oracles } = getCatalog(packages);
      [moves, oracles].forEach((entries) => {
        expect(entries.length).toBeGreaterThan(20);
        expect(new Set(entries.map(({ id }) => id)).size).toBe(entries.length);
        expect(new Set(entries.map(describeEntry)).size).toBe(entries.length);
      });
    });
  });

  it("starts the path with the rules package for entries it alone tells apart", () => {
    const { oracles } = getCatalog([starforged, sunderedIsles]);
    expect(search(oracles, "settlement name").slice(0, 2)).toEqual([
      "Ironsworn: Starforged Rulebook > Settlement Oracles > Settlement Name",
      "Sundered Isles > Settlement Oracles > Settlement Name",
    ]);
  });

  it("lists the moves that roll stats, and the oracles inside moves", () => {
    const { moves, oracles } = getCatalog([starforged]);
    expect(search(moves, "endure harm")).toEqual([
      "Suffer Moves > Endure Harm",
    ]);
    expect(search(oracles, "endure harm")).toEqual([
      "Suffer Moves > Endure Harm > Endure Harm",
    ]);
    expect(search(oracles, "ask likely")).toEqual(["Ask the Oracle > Likely"]);
  });
});

describe("searchRolls", () => {
  const { moves, oracles } = getCatalog([starforged]);

  it("tells same-named planet oracles apart by their path, in any word order", () => {
    expect(search(oracles, "atmosphere")).toHaveLength(11);
    const desert = ["Planet Oracles > Desert World > Atmosphere"];
    expect(search(oracles, "desert atmosphere")).toEqual(desert);
    expect(search(oracles, "atmosphere des")).toEqual(desert);
  });

  it("lists everything about one planet for its name", () => {
    const desert = search(oracles, "desert");
    expect(desert).toHaveLength(8);
    desert.forEach((entry) => expect(entry).toContain("Desert World"));
  });

  it("puts the closest name first", () => {
    expect(search(oracles, "action")[0]).toBe("Core Oracles > Action");
  });

  it("reads underscores as spaces", () => {
    expect(search(moves, "secure_an_adv")[0]).toBe(
      "Adventure Moves > Secure an Advantage",
    );
  });
});
