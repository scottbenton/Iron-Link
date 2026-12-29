import { Datasworn } from "@datasworn-community/core";
import elegy from "@datasworn-community/elegy/json/elegy.json";
import delve from "@datasworn-community/ironsworn-classic-delve/json/delve.json";
import lodestar from "@datasworn-community/ironsworn-classic-lodestar/json/lodestar.json";
import classic from "@datasworn-community/ironsworn-classic/json/classic.json";
import { describe, expect, it } from "vitest";

import { parseChallengeRankRules } from "../challengeRankRules";
import { parseMomentumRule } from "../momentumRule";
import { parsePositionRule } from "../positionRule";
import { parseTrackRules } from "../trackRules";

const packages = (...trees: unknown[]) =>
  Object.fromEntries(
    (trees as Datasworn.RulesPackage[]).map((tree) => [tree._id, tree]),
  );

describe("rules merged from the active packages", () => {
  const ironsworn = packages(classic, delve, lodestar);

  it("adds each expansion's track types to its ruleset's", () => {
    const tracks = parseTrackRules(ironsworn);
    expect(Object.keys(tracks)).toEqual([
      "vow",
      "journey",
      "combat",
      "delve",
      "scene_challenge",
    ]);
    expect(tracks.scene_challenge.track_kind).toBe("hybrid");
  });

  it("keeps the ruleset's ranks, position and momentum when an expansion declares none", () => {
    expect(parseChallengeRankRules(ironsworn).troublesome.progress_ticks).toBe(
      12,
    );
    expect(parsePositionRule(ironsworn)?.label).toBe("initiative");
    expect(parseMomentumRule(ironsworn)?.label).toBe("momentum");
  });

  it("has no position for a ruleset without one", () => {
    expect(parsePositionRule(packages(elegy))).toBeNull();
    expect(parseMomentumRule(packages(elegy))?.label).toBe("focus");
  });
});
