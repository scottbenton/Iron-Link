// The saved settings for generated pixel art. A generated icon or map
// background stores only these few values; the picture is drawn from them on
// each device. This module is small and loaded eagerly, so an icon can decide
// to fall back before the renderer is fetched. Anything that fails to parse
// reads as no generated art, and the caller shows its usual icon.
import * as z from "zod/mini";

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

// The colour schemes for space, which a nebula takes too.
export const SPACE_PALETTE_IDS = [
  "dusk",
  "verdant",
  "ice",
  "ember",
  "orchid",
  "autumn",
  "gold",
  "synthwave",
  "candy",
  "amber",
  "sunset",
  "nova",
  "twilight",
] as const;

export type SpacePaletteId = (typeof SPACE_PALETTE_IDS)[number];

// The colour schemes each type offers, in picker order, the first being the
// default. A saved palette is one of these ids, so an id is never renamed or
// reused. pixelPalettes.ts holds a scheme for each.
export const PALETTE_IDS = {
  "terran-wet": ["earth", "autumn", "swamp", "steppe", "alien", "teal"],
  "terran-dry": ["rust", "dune", "ash", "copper", "frost", "sulfur", "painted"],
  islands: ["tropical", "coral", "volcanic", "dusk", "arctic", "toxic"],
  "no-atmosphere": ["grey-moon", "dusty", "rust", "pale", "ochre", "basalt"],
  "gas-giant": ["saturn", "cream", "neptune", "mint", "amethyst", "crimson"],
  "ice-world": [
    "glacier",
    "teal-ice",
    "rose-frost",
    "methane",
    "algae",
    "deep-blue",
  ],
  "lava-world": ["molten", "basalt", "sulfur", "blue-fire", "ash", "venom"],
  asteroid: ["stone", "clay", "rust", "iron", "ice", "gold"],
  "black-hole": ["fire", "blue", "violet", "red", "teal", "white-gold"],
  galaxy: ["classic", "blue", "rose", "gold", "violet", "teal"],
  star: ["yellow", "blue", "red", "white", "orange", "corrupted"],
  "binary-star": ["yellow-and-red", "blue-and-white", "orange-and-red"],
  "artificial-star": [
    "blue-white",
    "white",
    "ice-blue",
    "gold",
    "emerald",
    "violet",
    "porcelain",
    "cyan",
  ],
  nebula: SPACE_PALETTE_IDS,
} as const satisfies Record<PlanetType, readonly string[]>;

export type PaletteId<T extends PlanetType = PlanetType> =
  (typeof PALETTE_IDS)[T][number];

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

export function isPaletteOf<T extends PlanetType>(
  type: T,
  palette: string,
): palette is PaletteId<T> {
  return (PALETTE_IDS[type] as readonly string[]).includes(palette);
}

const seedSchema = z.int().check(z.gte(1), z.lte(MAX_SEED));

const planetSchema = z
  .object({
    kind: z.literal("planet"),
    version: z.literal(1),
    type: z.enum(PLANET_TYPES),
    seed: seedSchema,
    palette: z.enum([...new Set(Object.values(PALETTE_IDS).flat())] as [
      PaletteId,
    ]),
    clouds: z.boolean(),
    ring: z.boolean(),
    animate: z.boolean(),
  })
  .check(z.refine((planet) => isPaletteOf(planet.type, planet.palette)));

const spaceSchema = z.object({
  kind: z.literal("space"),
  version: z.literal(1),
  seed: seedSchema,
  palette: z.enum(SPACE_PALETTE_IDS),
  // Star density, 0 to 1.
  stars: z.number().check(z.gte(0), z.lte(1)),
  animate: z.boolean(),
});

export type GeneratedPlanet = z.infer<typeof planetSchema>;
export type SpaceBackground = z.infer<typeof spaceSchema>;

export function isPlanetType(value: unknown): value is PlanetType {
  return PLANET_TYPES.includes(value as PlanetType);
}

// Clouds and a ring are kept only on types that can have them.
export function parseGeneratedPlanet(value: unknown): GeneratedPlanet | null {
  const result = planetSchema.safeParse(value);
  if (!result.success) return null;
  const planet = result.data;
  return {
    ...planet,
    clouds: planet.clouds && CLOUD_TYPES.has(planet.type),
    ring: planet.ring && RING_TYPES.has(planet.type),
  };
}

export function parseSpaceBackground(value: unknown): SpaceBackground | null {
  const result = spaceSchema.safeParse(value);
  return result.success ? result.data : null;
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
    palette: PALETTE_IDS[type][0],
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
    palette: SPACE_PALETTE_IDS[0],
    stars: 0.5,
    animate: true,
  };
}
