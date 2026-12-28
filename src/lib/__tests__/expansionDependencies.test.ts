import { Datasworn } from "@datasworn-community/core";
import { describe, expect, it, vi } from "vitest";

import {
  enforceExpansionDependencies,
  getExpansionDependencies,
  getExpansionDependents,
  sortRulesPackages,
} from "../expansionDependencies";

// Starsmith needs Sundered Isles, which needs the giveaways.
vi.mock("data/package.config", () => {
  const starforged = {
    giveaways_starforged: {},
    sundered_isles: { requires: ["giveaways_starforged"] },
    starsmith: { requires: ["sundered_isles"] },
  };
  return {
    includedExpansions: { starforged },
    allDefaultPackages: starforged,
  };
});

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

  it("turn off everything that is missing a requirement", () => {
    expect(
      enforceExpansionDependencies({
        starforged: { starsmith: true, sundered_isles: true, homebrew: true },
      }),
    ).toEqual({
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
