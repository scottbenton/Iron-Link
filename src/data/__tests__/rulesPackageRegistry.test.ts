import { describe, expect, it } from "vitest";

import {
  bundledRulesPackageRegistry,
  getUnknownRulesPackages,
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
      expansionIds: ["cyberforged", "futureExpansion"],
    });
  });

  it("calls nothing unknown while the registry is still loading", () => {
    const result = getUnknownRulesPackages(
      { futureRuleset: true },
      { starforged: { cyberforged: true } },
      { ...bundledRulesPackageRegistry, loaded: false },
    );

    expect(result).toEqual({ rulesetIds: [], expansionIds: [] });
  });
});
