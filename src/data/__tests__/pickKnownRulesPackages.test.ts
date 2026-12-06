import { describe, expect, it } from "vitest";

import { pickKnownRulesPackages } from "../package.config";

describe("pickKnownRulesPackages", () => {
  it("drops rulesets and expansions this build does not know", () => {
    const result = pickKnownRulesPackages(
      { starforged: true, futureRuleset: true },
      {
        starforged: { starsmith: true, cyberforged: true },
        futureRuleset: { futureExpansion: true },
      },
    );

    expect(result).toEqual({
      rulesets: { starforged: true },
      expansions: { starforged: { starsmith: true } },
    });
  });

  it("keeps inactive flags for known packages", () => {
    const result = pickKnownRulesPackages(
      { classic: false, starforged: true },
      { classic: { delve: false } },
    );

    expect(result).toEqual({
      rulesets: { classic: false, starforged: true },
      expansions: { classic: { delve: false } },
    });
  });
});
