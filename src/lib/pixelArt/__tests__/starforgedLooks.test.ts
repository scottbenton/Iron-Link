// @vitest-environment node
import { describe, expect, it } from "vitest";

import { paletteNames } from "lib/pixelArt/pixelPalettes";
import { getStarforgedLook, seedFromId } from "lib/pixelArt/starforgedLooks";

const IDS = Array.from({ length: 40 }, (_, i) => `entry-${i}`);

function looksFor(values: Record<string, string>): string[] {
  const names = new Set<string>();
  for (const id of IDS) {
    const look = getStarforgedLook(id, values);
    if (look) {
      const { type, palette } = look.planet;
      names.add(`${type} ${paletteNames(type)[palette]}`);
    }
  }
  return [...names].sort();
}

describe("getStarforgedLook", () => {
  it.each([
    [
      "Desert World",
      ["terran-dry Dune", "terran-dry Rust", "terran-dry Sulfur"],
    ],
    [
      "Jovian World",
      [
        "gas-giant Cream",
        "gas-giant Crimson",
        "gas-giant Neptune",
        "gas-giant Saturn",
      ],
    ],
    ["Tainted World", ["islands Toxic", "terran-wet Alien"]],
    ["Shattered World", ["asteroid Clay", "asteroid Iron", "asteroid Stone"]],
  ])("picks %s from its colour schemes", (planetClass, expected) => {
    expect(looksFor({ locationType: "Planet", planetClass })).toEqual(expected);
  });

  it("keeps the Location Type icon until the deciding field is set", () => {
    expect(getStarforgedLook("a", { locationType: "Planet" })).toBeNull();
    expect(getStarforgedLook("a", { locationType: "Star" })).toBeNull();
    expect(getStarforgedLook("a", { locationType: "Sector" })).toBeNull();
    expect(
      getStarforgedLook("a", { locationType: "Planet", planetClass: "Hollow" }),
    ).toBeNull();
    expect(getStarforgedLook("a", { locationType: "Settlement" })).toBeNull();
  });

  it("makes an airless grave world bare rock with no clouds", () => {
    expect(
      looksFor({
        locationType: "Planet",
        planetClass: "Grave World",
        planetAtmosphere: "None / thin",
      }),
    ).toEqual(["no-atmosphere Basalt", "no-atmosphere Grey moon"]);
    const look = getStarforgedLook("a", {
      locationType: "Planet",
      planetClass: "Ice World",
      planetAtmosphere: "None / thin",
    });
    expect(look?.planet.clouds).toBe(false);
  });

  it("lets Observed From Space add a ring or change the colours", () => {
    const ringed = getStarforgedLook("a", {
      locationType: "Planet",
      planetClass: "Rocky World",
      planetObservedFromSpace: "Dense ring system",
    });
    expect(ringed?.planet.ring).toBe(true);
    expect(
      looksFor({
        locationType: "Planet",
        planetClass: "Ice World",
        planetObservedFromSpace: "Vibrantly colored ice",
      }),
    ).toEqual(["ice-world Rose frost"]);
  });

  it.each([
    ["Smoldering red star", "star Red"],
    ["Corrupted star radiating with unnatural light", "star Corrupted"],
    [
      "Two stars in close orbit connected by fiery tendrils of energy",
      "binary-star Yellow and red",
    ],
    ["Black hole allows nothing to escape—not even light", "black-hole Fire"],
    [
      "Artificial star constructed by a long-dead civilization",
      "artificial-star Blue white",
    ],
    ["A pale white dwarf", "star White"],
    ["Something nobody rolled", "star Yellow"],
  ])("draws the star %s", (description, expected) => {
    expect(looksFor({ locationType: "Star", description })).toEqual([expected]);
  });

  it("gives a sector a nebula and a map in the region's space colours", () => {
    expect(looksFor({ locationType: "Sector", region: "Outlands" })).toEqual([
      "nebula Space 11",
    ]);
    const look = getStarforgedLook("a", {
      locationType: "Sector",
      region: "Void",
    });
    expect(look?.space).toMatchObject({ palette: 6, stars: 0.12 });
    expect(look?.space?.seed).toBe(seedFromId("a"));
  });
});
