// @vitest-environment node
import { describe, expect, it } from "vitest";

import { PIXEL_ART_DATA } from "lib/pixelArt/pixelArtData";
import {
  PALETTE_COUNTS,
  PLANET_TYPES,
  SPACE_PALETTE_COUNT,
  defaultPlanet,
  parseGeneratedPlanet,
  parseSpaceBackground,
} from "lib/pixelArt/pixelArtSettings";
import { BINARY_PAIRS, SUNS, paletteNames } from "lib/pixelArt/pixelPalettes";
import { planetSize } from "lib/pixelArt/pixelPlanets";
import { mulberry32 } from "lib/pixelArt/random";

describe("parseGeneratedPlanet", () => {
  it("reads a saved planet", () => {
    const planet = defaultPlanet("gas-giant", 42);
    expect(parseGeneratedPlanet(JSON.parse(JSON.stringify(planet)))).toEqual(
      planet,
    );
  });

  it("refuses unknown types, versions and out of range values", () => {
    const planet = defaultPlanet("terran-wet", 7);
    expect(parseGeneratedPlanet({ ...planet, type: "moon" })).toBeNull();
    expect(parseGeneratedPlanet({ ...planet, version: 2 })).toBeNull();
    expect(parseGeneratedPlanet({ ...planet, seed: 0 })).toBeNull();
    expect(parseGeneratedPlanet({ ...planet, palette: 99 })).toBeNull();
    expect(parseGeneratedPlanet("planet")).toBeNull();
  });

  it("turns off clouds and rings a type cannot have", () => {
    const parsed = parseGeneratedPlanet({
      ...defaultPlanet("asteroid", 3),
      clouds: true,
      ring: true,
    });
    expect(parsed).toMatchObject({ clouds: false, ring: false });
  });
});

describe("parseSpaceBackground", () => {
  it("reads saved space and refuses bad values", () => {
    const space = {
      kind: "space",
      version: 1,
      seed: 5,
      palette: 3,
      stars: 0.4,
      animate: false,
    };
    expect(parseSpaceBackground(space)).toEqual(space);
    expect(
      parseSpaceBackground({ ...space, palette: SPACE_PALETTE_COUNT }),
    ).toBeNull();
    expect(parseSpaceBackground({ ...space, stars: 2 })).toBeNull();
  });
});

describe("palettes", () => {
  it("offers as many palettes as each type allows", () => {
    for (const type of PLANET_TYPES) {
      expect(paletteNames(type)).toHaveLength(PALETTE_COUNTS[type]);
    }
    expect(PIXEL_ART_DATA.spacePalettes).toHaveLength(SPACE_PALETTE_COUNT);
    for (const pair of BINARY_PAIRS) {
      for (const sun of pair.suns) expect(SUNS[sun]).toBeDefined();
    }
  });
});

describe("planetSize", () => {
  it("leaves room for a ring", () => {
    const plain = { ...defaultPlanet("gas-giant", 1), ring: false, pixels: 48 };
    const ringed = { ...plain, ring: true };
    expect(planetSize(plain)).toEqual([48, 48]);
    expect(planetSize(ringed)[0]).toBeGreaterThan(48);
  });
});

describe("mulberry32", () => {
  it("repeats for a seed", () => {
    const a = mulberry32(9);
    const b = mulberry32(9);
    const first = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(first);
    for (const value of first) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
