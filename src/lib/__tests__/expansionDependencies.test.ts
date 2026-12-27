import { Datasworn } from "@datasworn-community/core";
import { describe, expect, it, vi } from "vitest";

import {
  enforceExpansionDependencies,
  getExpansionDependencies,
  getExpansionDependents,
  sortRulesPackages,
} from "../expansionDependencies";

// Starsmith needs Sundered Isles, which needs the giveaways.
vi.mock("data/packageDependencies", () => ({
  packageDependencies: {
    starsmith: { required: ["sundered_isles"] },
    sundered_isles: { required: ["giveaways_starforged"] },
    lodestar: { optional: ["delve"] },
  },
}));

describe("expansion dependencies", () => {
  it("follow requirements through other expansions, both ways", () => {
    expect(getExpansionDependencies("starsmith")).toEqual([
      "sundered_isles",
      "giveaways_starforged",
    ]);
    expect(
      getExpansionDependents("starforged", "giveaways_starforged"),
    ).toEqual(["sundered_isles", "starsmith"]);
  });

  it("leave out optional expansions", () => {
    expect(getExpansionDependencies("lodestar")).toEqual([]);
    expect(getExpansionDependents("classic", "delve")).toEqual([]);
  });

  it("turn off everything that is missing a requirement", () => {
    expect(
      enforceExpansionDependencies({
        classic: { lodestar: true },
        starforged: { starsmith: true, sundered_isles: true, homebrew: true },
      }),
    ).toEqual({
      classic: { lodestar: true },
      starforged: { starsmith: false, sundered_isles: false, homebrew: true },
    });
  });
});

describe("sortRulesPackages", () => {
  const expansion = (
    id: string,
    dependencies?: Datasworn.ExpansionDependencies,
  ) => ({
    _id: id,
    type: "expansion",
    ruleset: "base",
    expansion_dependencies: dependencies,
  });
  const sortedIds = (...packages: { _id: string }[]) =>
    Object.keys(
      sortRulesPackages(
        Object.fromEntries(
          packages.map((p) => [p._id, p]),
        ) as unknown as Record<string, Datasworn.RulesPackage>,
      ),
    );
  const base = {
    _id: "base",
    type: "ruleset",
    expansion_dependencies: { optional: ["caves"] },
  };

  it("puts each package after its ruleset and dependencies", () => {
    expect(
      sortedIds(
        expansion("gifts", { optional: ["caves", "absent"] }),
        expansion("star", { required: ["caves"] }),
        expansion("caves"),
        base,
      ),
    ).toEqual(["base", "caves", "gifts", "star"]);
  });

  it("keeps the given order of packages that don't depend on each other", () => {
    expect(sortedIds(base, expansion("b"), expansion("a"))).toEqual([
      "base",
      "b",
      "a",
    ]);
  });
});
