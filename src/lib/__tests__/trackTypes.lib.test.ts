import { Datasworn } from "@datasworn-community/core";
import elegy from "@datasworn-community/elegy/json/elegy.json";
import classic from "@datasworn-community/ironsworn-classic/json/classic.json";
import starforged from "@datasworn-community/starforged/json/starforged.json";
import { describe, expect, it } from "vitest";

import { getTrackTypeKey, getTrackTypeLabel } from "../trackTypes.lib";

const rules = {
  classic: (classic as unknown as Datasworn.Ruleset).rules.tracks,
  starforged: (starforged as unknown as Datasworn.Ruleset).rules.tracks,
  elegy: (elegy as unknown as Datasworn.Ruleset).rules.tracks,
};

describe("getTrackTypeKey", () => {
  it.each([
    ["vow", "vow", "vow", "elegy"],
    ["journey", "journey", "expedition", "journey"],
    ["fray", "combat", "combat", "combat"],
    ["bondProgress", "connection", "connection", "connection"],
    ["sceneChallenge", "scene_challenge", "scene_challenge", "scene_challenge"],
    ["clock", "clock", "clock", "clock"],
    ["delve", "delve", "delve", "delve"],
  ])("reads %s in each ruleset", (stored, inClassic, inStarforged, inElegy) => {
    expect(getTrackTypeKey(stored, rules.classic)).toBe(inClassic);
    expect(getTrackTypeKey(stored, rules.starforged)).toBe(inStarforged);
    expect(getTrackTypeKey(stored, rules.elegy)).toBe(inElegy);
  });
});

describe("getTrackTypeLabel", () => {
  it("titles the rule's label", () => {
    expect(getTrackTypeLabel("scene_challenge", rules.starforged)).toBe(
      "Scene Challenge",
    );
  });

  it("names a type the rules don't declare after its key", () => {
    expect(getTrackTypeLabel("scene_challenge", rules.classic)).toBe(
      "Scene Challenge",
    );
  });
});
