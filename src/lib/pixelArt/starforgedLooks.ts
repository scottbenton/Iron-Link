// Starforged entries get a pixel-art look from their own fields: a Planet's
// class, a Star's description and a Sector's region. The look is worked out
// each time it is drawn and never saved, so changing a field changes the
// picture, and an icon the person picks always wins. Settlements, derelicts
// and vaults keep their Location Type icons.
import type {
  GeneratedPlanet,
  PlanetType,
  SpaceBackground,
} from "./pixelArtSettings";
import { CLOUD_TYPES, RING_TYPES } from "./pixelArtSettings";
import { mulberry32 } from "./random";

export const STARFORGED_SETTING_KEY = "world:starforged/forge";

// The field keys the Starforged template uses.
export const STARFORGED_LOOK_FIELDS = [
  "locationType",
  "region",
  "planetClass",
  "description",
  "planetAtmosphere",
  "planetObservedFromSpace",
] as const;

export type StarforgedLookField = (typeof STARFORGED_LOOK_FIELDS)[number];
export type StarforgedLookValues = Partial<Record<StarforgedLookField, string>>;

export interface StarforgedLook {
  planet: GeneratedPlanet;
  // A sector's map background, for maps with none of their own.
  space?: SpaceBackground;
}

// A look is a type and an index into that type's colour schemes
// (pixelPalettes.ts). The comments name the scheme.
type Look = [PlanetType, number];

interface PlanetClassLooks {
  looks: Look[];
  // Unset leaves the type's own default.
  clouds?: boolean;
  ring?: boolean;
  // Used instead when the atmosphere is "None / thin".
  airless?: Look[];
}

const PLANET_CLASSES: Record<string, PlanetClassLooks> = {
  "desert world": {
    // Dune, Rust, Sulfur
    looks: [
      ["terran-dry", 1],
      ["terran-dry", 0],
      ["terran-dry", 5],
    ],
    clouds: false,
  },
  "furnace world": {
    // Molten, Basalt, Ash, Sulfur
    looks: [
      ["lava-world", 0],
      ["lava-world", 1],
      ["lava-world", 4],
      ["lava-world", 2],
    ],
    clouds: false,
  },
  "grave world": {
    // Ash, Copper
    looks: [
      ["terran-dry", 2],
      ["terran-dry", 3],
    ],
    clouds: false,
    // Basalt, Grey moon
    airless: [
      ["no-atmosphere", 5],
      ["no-atmosphere", 0],
    ],
  },
  "ice world": {
    // Glacier, Teal ice, Deep blue, Methane
    looks: [
      ["ice-world", 0],
      ["ice-world", 1],
      ["ice-world", 5],
      ["ice-world", 3],
    ],
    clouds: true,
  },
  "jovian world": {
    // Saturn, Cream, Neptune, Crimson
    looks: [
      ["gas-giant", 0],
      ["gas-giant", 1],
      ["gas-giant", 2],
      ["gas-giant", 5],
    ],
    ring: true,
  },
  "jungle world": {
    // Swamp, Earth, Steppe
    looks: [
      ["terran-wet", 2],
      ["terran-wet", 0],
      ["terran-wet", 3],
    ],
    clouds: true,
  },
  "ocean world": {
    // Tropical, Coral
    looks: [
      ["islands", 0],
      ["islands", 1],
    ],
    clouds: true,
  },
  "rocky world": {
    // Grey moon, Dusty, Ochre, Pale
    looks: [
      ["no-atmosphere", 0],
      ["no-atmosphere", 1],
      ["no-atmosphere", 4],
      ["no-atmosphere", 3],
    ],
    clouds: false,
  },
  "shattered world": {
    // Stone, Iron, Clay
    looks: [
      ["asteroid", 0],
      ["asteroid", 3],
      ["asteroid", 1],
    ],
  },
  "tainted world": {
    // Islands Toxic, Terran Wet Alien
    looks: [
      ["islands", 5],
      ["terran-wet", 4],
    ],
    clouds: true,
  },
  "vital world": {
    // Earth, Autumn, Teal, Islands Tropical
    looks: [
      ["terran-wet", 0],
      ["terran-wet", 1],
      ["terran-wet", 5],
      ["islands", 0],
    ],
    clouds: true,
  },
};

interface ObservedLook {
  ring?: boolean;
  clouds?: boolean;
  // Swaps the colours when the planet is already this type.
  look?: Look;
}

// Observed From Space rows that change what would be seen from orbit.
const OBSERVED: Record<string, ObservedLook> = {
  "complex ring system": { ring: true },
  "dense ring system": { ring: true },
  "persistent cloud cover": { clouds: true },
  "perpetual overcast": { clouds: true },
  "stagnant cloud cover": { clouds: true },
  "thick, murky atmosphere": { clouds: true },
  "lightning-wracked ash clouds": { clouds: true },
  "global hurricanes": { clouds: true },
  "unusual atmospheric colors": { look: ["gas-giant", 4] }, // Amethyst
  "vibrant terrain colors": { look: ["terran-dry", 6] }, // Painted
  "unusual vegetation color": { look: ["terran-wet", 4] }, // Alien
  "unusual water color": { look: ["islands", 3] }, // Dusk
  "semi-frozen oceans": { look: ["islands", 4] }, // Arctic
  "emerging volcanoes": { look: ["islands", 2] }, // Volcanic
  "vibrantly colored ice": { look: ["ice-world", 2] }, // Rose frost
  "fiery planetary core": { look: ["asteroid", 2] }, // Rust
};

interface StellarObject {
  text: string;
  // Words that identify the row in a description someone typed.
  keys: string[];
  look: Look;
}

// The Stellar Object rows, in table order. Suns: Yellow 0, Blue 1, Red 2,
// White 3, Orange 4, Corrupted 5.
const STELLAR_OBJECTS: StellarObject[] = [
  { text: "smoldering red star", keys: ["red"], look: ["star", 2] },
  { text: "glowing orange star", keys: ["orange"], look: ["star", 4] },
  { text: "burning yellow star", keys: ["yellow"], look: ["star", 0] },
  { text: "blazing blue star", keys: ["blue"], look: ["star", 1] },
  {
    text: "young star incubating in a molecular cloud",
    keys: ["young", "molecular"],
    look: ["star", 0],
  },
  {
    text: "white dwarf shining with spectral light",
    keys: ["white dwarf", "white"],
    look: ["star", 3],
  },
  {
    text: "corrupted star radiating with unnatural light",
    keys: ["corrupt", "unnatural"],
    look: ["star", 5],
  },
  {
    text: "neutron star surrounded by intense magnetic fields",
    keys: ["neutron", "magnet"],
    look: ["star", 1],
  },
  {
    text: "two stars in close orbit connected by fiery tendrils of energy",
    keys: ["two stars", "binary"],
    look: ["binary-star", 0], // Yellow and red
  },
  {
    text: "black hole allows nothing to escape",
    keys: ["black hole"],
    look: ["black-hole", 0], // Fire
  },
  {
    text: "hypergiant star generating turbulent solar winds",
    keys: ["hypergiant", "giant"],
    look: ["star", 2],
  },
  {
    text: "artificial star constructed by a long-dead civilization",
    keys: ["artificial"],
    look: ["artificial-star", 0], // Blue white
  },
  {
    text: "unstable star showing signs of impending supernova",
    keys: ["unstable", "supernova"],
    look: ["star", 2],
  },
];

interface RegionLook {
  // A space colour scheme, shared by the sector's icon and its map.
  space: number;
  stars: number;
}

// Busier, brighter space nearer settled worlds.
const REGIONS: Record<string, RegionLook> = {
  terminus: { space: 2, stars: 0.75 },
  outlands: { space: 10, stars: 0.5 },
  expanse: { space: 4, stars: 0.3 },
  void: { space: 6, stars: 0.12 },
};

function normalize(value: string | undefined): string {
  return (value ?? "").trim().toLowerCase();
}

// Entry ids are UUIDs; a stable hash gives every entry its own seed on every
// device.
export function seedFromId(id: string): number {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) {
    hash = Math.imul(hash ^ id.charCodeAt(i), 16777619);
  }
  return 1 + ((hash >>> 0) % 9999);
}

function planet(
  [type, palette]: Look,
  seed: number,
  clouds = false,
  ring = false,
): GeneratedPlanet {
  return {
    kind: "planet",
    version: 1,
    type,
    seed,
    palette,
    clouds: clouds && CLOUD_TYPES.has(type),
    ring: ring && RING_TYPES.has(type),
    animate: true,
  };
}

function planetLook(
  seed: number,
  values: StarforgedLookValues,
): StarforgedLook | null {
  const planetClass = PLANET_CLASSES[normalize(values.planetClass)];
  if (!planetClass) return null;
  const airless = normalize(values.planetAtmosphere).startsWith("none");
  const looks =
    airless && planetClass.airless ? planetClass.airless : planetClass.looks;
  const random = mulberry32(seed);
  let look = looks[Math.floor(random() * looks.length)];
  const [type] = look;
  let clouds =
    planetClass.clouds ??
    (type === "terran-wet" || type === "islands" || type === "ice-world");
  let ring = planetClass.ring ?? false;

  const observedText = normalize(values.planetObservedFromSpace);
  const observed = Object.entries(OBSERVED).find(([row]) =>
    observedText.startsWith(row),
  )?.[1];
  if (observed?.ring) ring = true;
  if (observed?.clouds) clouds = true;
  if (observed?.look && observed.look[0] === type) look = observed.look;
  if (airless) clouds = false;

  return { planet: planet(look, seed, clouds, ring) };
}

function starLook(
  seed: number,
  values: StarforgedLookValues,
): StarforgedLook | null {
  const description = normalize(values.description);
  if (!description) return null;
  const row =
    STELLAR_OBJECTS.find((object) => description.startsWith(object.text)) ??
    STELLAR_OBJECTS.find((object) =>
      object.keys.some((key) => description.includes(key)),
    );
  return { planet: planet(row?.look ?? ["star", 0], seed) };
}

function sectorLook(
  seed: number,
  values: StarforgedLookValues,
): StarforgedLook | null {
  const region = REGIONS[normalize(values.region)];
  if (!region) return null;
  return {
    // A patch of the sector's own space, in its colours.
    planet: planet(["nebula", region.space], seed),
    space: {
      kind: "space",
      version: 1,
      seed,
      palette: region.space,
      stars: region.stars,
      animate: true,
    },
  };
}

// The look for a Starforged entry, or null while the field that decides it
// (Planet Class, a star's Description, a sector's Region) is unset or not
// one the table knows, so the entry keeps its Location Type icon.
export function getStarforgedLook(
  entryId: string,
  values: StarforgedLookValues,
): StarforgedLook | null {
  const seed = seedFromId(entryId);
  switch (normalize(values.locationType)) {
    case "planet":
      return planetLook(seed, values);
    case "star":
      return starLook(seed, values);
    case "sector":
      return sectorLook(seed, values);
    default:
      return null;
  }
}
