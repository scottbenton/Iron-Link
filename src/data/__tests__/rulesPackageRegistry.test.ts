// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  bundledRulesPackageRegistry,
  getUnknownRulesPackages,
  removeRulesPackage,
} from "../rulesPackageRegistry";

describe("getUnknownRulesPackages", () => {
  it("lists active packages the registry does not have", () => {
    const result = getUnknownRulesPackages(
      { starforged: true, futureRuleset: true, oldRuleset: false },
      {
        starforged: { starsmith: true, cyberforged: true, retired: false },
        futureRuleset: { futureExpansion: true },
        oldRuleset: { oldExpansion: true },
      },
      bundledRulesPackageRegistry,
    );

    expect(result).toEqual({
      rulesetIds: ["futureRuleset"],
      expansions: [
        { rulesetId: "starforged", expansionId: "cyberforged" },
        { rulesetId: "futureRuleset", expansionId: "futureExpansion" },
      ],
    });
  });

  it("calls nothing unknown while the registry is still loading", () => {
    const result = getUnknownRulesPackages(
      { futureRuleset: true },
      { starforged: { cyberforged: true } },
      { ...bundledRulesPackageRegistry, loaded: false },
    );

    expect(result).toEqual({ rulesetIds: [], expansions: [] });
  });
});

describe("removeRulesPackage", () => {
  it("removes an expansion and leaves the rest", () => {
    const result = removeRulesPackage(
      { starforged: true },
      { starforged: { starsmith: true, cyberforged: true } },
      { rulesetId: "starforged", expansionId: "cyberforged" },
    );

    expect(result).toEqual({
      rulesets: { starforged: true },
      expansions: { starforged: { starsmith: true } },
    });
  });

  it("removes a ruleset together with its expansions", () => {
    const result = removeRulesPackage(
      { starforged: true, futureRuleset: true },
      {
        starforged: { starsmith: true },
        futureRuleset: { futureExpansion: true },
      },
      { rulesetId: "futureRuleset" },
    );

    expect(result).toEqual({
      rulesets: { starforged: true },
      expansions: { starforged: { starsmith: true } },
    });
  });
});
