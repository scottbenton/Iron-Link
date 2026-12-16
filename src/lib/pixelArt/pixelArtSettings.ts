// The saved settings for generated pixel art. A generated icon or map
// background stores only these few values; the picture is drawn from them on
// each device. This module is small and loaded eagerly, so an icon can decide
// to fall back before the renderer is fetched. Anything that fails to parse
// reads as no generated art, and the caller shows its usual icon.

export const PLANET_TYPES = [
  "terran-wet",
  "terran-dry",
  "islands",
  "no-atmosphere",
  "gas-giant",
  "ice-world",
  "lava-world",
  "asteroid",
  "black-hole",
  "galaxy",
  "star",
  "binary-star",
  "artificial-star",
  "nebula",
] as const;

export type PlanetType = (typeof PLANET_TYPES)[number];

export const SPACE_PALETTE_COUNT = 13;

// How many colour schemes each type offers. A saved palette is an index into
// that type's list in pixelPalettes.ts, so the lists only ever grow.
export const PALETTE_COUNTS: Record<PlanetType, number> = {
  "terran-wet": 6,
  "terran-dry": 7,
  islands: 6,
  "no-atmosphere": 6,
  "gas-giant": 6,
  "ice-world": 6,
  "lava-world": 6,
  asteroid: 6,
  "black-hole": 6,
  galaxy: 6,
  star: 6,
  "binary-star": 3,
  "artificial-star": 3,
  // A nebula takes the space backgrounds' schemes.
  nebula: SPACE_PALETTE_COUNT,
};

export const RING_TYPES: ReadonlySet<PlanetType> = new Set([
  "terran-wet",
  "terran-dry",
  "islands",
  "no-atmosphere",
  "gas-giant",
  "ice-world",
  "lava-world",
]);

export const CLOUD_TYPES: ReadonlySet<PlanetType> = new Set([
  "terran-wet",
  "terran-dry",
  "islands",
  "ice-world",
  "lava-world",
]);

// Types drawn as one still frame, so the picker offers no animation.
export const STILL_TYPES: ReadonlySet<PlanetType> = new Set(["nebula"]);

// Types with one look per colour scheme, so the picker shows no variants.
export const SINGLE_LOOK_TYPES: ReadonlySet<PlanetType> = new Set([
  "black-hole",
  "star",
  "binary-star",
  "artificial-star",
]);

export const MAX_SEED = 1_000_000;

export interface GeneratedPlanet {
  kind: "planet";
  version: 1;
  type: PlanetType;
  seed: number;
  palette: number;
  clouds: boolean;
  ring: boolean;
  animate: boolean;
}

export interface SpaceBackground {
  kind: "space";
  version: 1;
  seed: number;
  palette: number;
  // Star density, 0 to 1.
  stars: number;
  animate: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isIndex(value: unknown, count: number): value is number {
  return (
    Number.isInteger(value) &&
    (value as number) >= 0 &&
    (value as number) < count
  );
}

function isSeed(value: unknown): value is number {
  return (
    Number.isInteger(value) &&
    (value as number) >= 1 &&
    (value as number) <= MAX_SEED
  );
}

export function isPlanetType(value: unknown): value is PlanetType {
  return PLANET_TYPES.includes(value as PlanetType);
}

export function parseGeneratedPlanet(value: unknown): GeneratedPlanet | null {
  if (!isRecord(value) || value.kind !== "planet" || value.version !== 1) {
    return null;
  }
  const { type, seed, palette, clouds, ring, animate } = value;
  if (
    !isPlanetType(type) ||
    !isSeed(seed) ||
    !isIndex(palette, PALETTE_COUNTS[type]) ||
    typeof clouds !== "boolean" ||
    typeof ring !== "boolean" ||
    typeof animate !== "boolean"
  ) {
    return null;
  }
  return {
    kind: "planet",
    version: 1,
    type,
    seed,
    palette,
    clouds: clouds && CLOUD_TYPES.has(type),
    ring: ring && RING_TYPES.has(type),
    animate,
  };
}

export function parseSpaceBackground(value: unknown): SpaceBackground | null {
  if (!isRecord(value) || value.kind !== "space" || value.version !== 1) {
    return null;
  }
  const { seed, palette, stars, animate } = value;
  if (
    !isSeed(seed) ||
    !isIndex(palette, SPACE_PALETTE_COUNT) ||
    typeof stars !== "number" ||
    !(stars >= 0 && stars <= 1) ||
    typeof animate !== "boolean"
  ) {
    return null;
  }
  return { kind: "space", version: 1, seed, palette, stars, animate };
}

export function randomSeed(): number {
  return 1 + Math.floor(Math.random() * MAX_SEED);
}

export function defaultPlanet(type: PlanetType, seed: number): GeneratedPlanet {
  return {
    kind: "planet",
    version: 1,
    type,
    seed,
    palette: 0,
    clouds: type === "terran-wet" || type === "islands" || type === "ice-world",
    ring: type === "gas-giant",
    animate: true,
  };
}

export function defaultSpaceBackground(seed: number): SpaceBackground {
  return {
    kind: "space",
    version: 1,
    seed,
    palette: 0,
    stars: 0.5,
    animate: true,
  };
}
