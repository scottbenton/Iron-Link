import { describe, expect, it } from "vitest";

import {
  getActiveUnknownPackageIds,
  mergeUnknownRulesPackages,
  pickKnownRulesPackages,
} from "../package.config";

describe("pickKnownRulesPackages", () => {
  it("splits off rulesets and expansions this build does not know", () => {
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
      unknown: {
        rulesets: { futureRuleset: true },
        expansions: {
          starforged: { cyberforged: true },
          futureRuleset: { futureExpansion: true },
        },
      },
    });
  });

  it("keeps inactive flags for known packages", () => {
    const result = pickKnownRulesPackages(
      { classic: false, starforged: true },
      { classic: { delve: false } },
    );

    expect(result.rulesets).toEqual({ classic: false, starforged: true });
    expect(result.expansions).toEqual({ classic: { delve: false } });
    expect(result.unknown).toEqual({ rulesets: {}, expansions: {} });
  });
});

describe("getActiveUnknownPackageIds", () => {
  it("lists active unknown packages under active rulesets only", () => {
    const ids = getActiveUnknownPackageIds(
      { starforged: true, classic: false },
      {
        rulesets: { futureRuleset: true, oldRuleset: false },
        expansions: {
          starforged: { cyberforged: true, retired: false },
          classic: { classicHomebrew: true },
          futureRuleset: { futureExpansion: true },
        },
      },
    );

    expect(ids).toEqual(["futureRuleset", "cyberforged", "futureExpansion"]);
  });
});

describe("mergeUnknownRulesPackages", () => {
  it("writes unknown flags back alongside the saved known ones", () => {
    const merged = mergeUnknownRulesPackages(
      { starforged: true },
      { starforged: { starsmith: false } },
      {
        rulesets: { futureRuleset: true },
        expansions: { starforged: { cyberforged: true } },
      },
    );

    expect(merged).toEqual({
      rulesets: { starforged: true, futureRuleset: true },
      expansions: { starforged: { starsmith: false, cyberforged: true } },
    });
  });
});
