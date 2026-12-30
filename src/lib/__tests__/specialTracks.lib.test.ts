import { describe, expect, it, vi } from "vitest";

import { RULESETS } from "tests/datasworn/rulesets";

import {
  getExperiencePerBox,
  getSpecialTrackRollTicks,
  getSpecialTrackTicks,
  toSpecialTrack,
} from "../specialTracks.lib";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const legacy = RULESETS.starforged[0].rules!.special_tracks!.quests_legacy;
const bonds = RULESETS.classic[0].rules!.special_tracks!.bonds;

describe("a legacy track", () => {
  const mark = (value: number, isLegacy: boolean, delta: number) =>
    toSpecialTrack(
      getSpecialTrackTicks({ value, isLegacy }, legacy) + delta,
      legacy,
    );

  it("carries what is left over the 10 box, and takes both back", () => {
    expect(mark(39, false, 2)).toEqual({ value: 1, isLegacy: true });
    expect(mark(1, true, -2)).toEqual({ value: 39, isLegacy: false });
  });

  it("starts again each time it fills", () => {
    expect(mark(38, true, 3)).toEqual({ value: 1, isLegacy: true });
  });

  it("stops at 0", () => {
    expect(mark(1, false, -4)).toEqual({ value: 0, isLegacy: false });
  });

  it("reads a track stored as full as one that has filled", () => {
    expect(
      toSpecialTrack(getSpecialTrackTicks({ value: 40 }, legacy), legacy),
    ).toEqual({ value: 0, isLegacy: true });
  });

  it("earns less per box and rolls as full once it has filled", () => {
    expect(getExperiencePerBox(12, legacy)).toBe(2);
    expect(getExperiencePerBox(52, legacy)).toBe(1);
    expect(getSpecialTrackRollTicks({ value: 12 }, legacy)).toBe(12);
    expect(
      getSpecialTrackRollTicks({ value: 12, isLegacy: true }, legacy),
    ).toBe(40);
  });
});

describe("a track that doesn't roll over", () => {
  it("stops when full", () => {
    expect(
      toSpecialTrack(getSpecialTrackTicks({ value: 39 }, bonds) + 4, bonds),
    ).toEqual({ value: 40 });
    expect(getExperiencePerBox(40, bonds)).toBe(0);
  });
});
