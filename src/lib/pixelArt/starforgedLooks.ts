// Starforged entries get a pixel-art look from their own fields: a Planet's
// class, a Star's description and a Sector's region. The look is worked out
// each time it is drawn and never saved, so changing a field changes the
// picture, and an icon the person picks always wins. Settlements, derelicts
// and vaults keep their Location Type icons.
import type {
  GeneratedPlanet,
  PaletteId,
  PlanetType,
  SpaceBackground,
  SpacePaletteId,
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

// A look is a type and one of that type's colour schemes.
type Look = { [T in PlanetType]: [T, PaletteId<T>] }[PlanetType];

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
    looks: [
      ["terran-dry", "dune"],
      ["terran-dry", "rust"],
      ["terran-dry", "sulfur"],
    ],
    clouds: false,
  },
  "furnace world": {
    looks: [
      ["lava-world", "molten"],
      ["lava-world", "basalt"],
      ["lava-world", "ash"],
      ["lava-world", "sulfur"],
    ],
    clouds: false,
  },
  "grave world": {
    looks: [
      ["terran-dry", "ash"],
      ["terran-dry", "copper"],
    ],
    clouds: false,
    airless: [
      ["no-atmosphere", "basalt"],
      ["no-atmosphere", "grey-moon"],
    ],
  },
  "ice world": {
    looks: [
      ["ice-world", "glacier"],
      ["ice-world", "teal-ice"],
      ["ice-world", "deep-blue"],
      ["ice-world", "methane"],
    ],
    clouds: true,
  },
  "jovian world": {
    looks: [
      ["gas-giant", "saturn"],
      ["gas-giant", "cream"],
      ["gas-giant", "neptune"],
      ["gas-giant", "crimson"],
    ],
    ring: true,
  },
  "jungle world": {
    looks: [
      ["terran-wet", "swamp"],
      ["terran-wet", "earth"],
      ["terran-wet", "steppe"],
    ],
    clouds: true,
  },
  "ocean world": {
    looks: [
      ["islands", "tropical"],
      ["islands", "coral"],
    ],
    clouds: true,
  },
  "rocky world": {
    looks: [
      ["no-atmosphere", "grey-moon"],
      ["no-atmosphere", "dusty"],
      ["no-atmosphere", "ochre"],
      ["no-atmosphere", "pale"],
    ],
    clouds: false,
  },
  "shattered world": {
    looks: [
      ["asteroid", "stone"],
      ["asteroid", "iron"],
      ["asteroid", "clay"],
    ],
  },
  "tainted world": {
    // Islands Toxic, Terran Wet Alien
    looks: [
      ["islands", "toxic"],
      ["terran-wet", "alien"],
    ],
    clouds: true,
  },
  "vital world": {
    // Earth, Autumn, Teal, Islands Tropical
    looks: [
      ["terran-wet", "earth"],
      ["terran-wet", "autumn"],
      ["terran-wet", "teal"],
      ["islands", "tropical"],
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
  "unusual atmospheric colors": { look: ["gas-giant", "amethyst"] },
  "vibrant terrain colors": { look: ["terran-dry", "painted"] },
  "unusual vegetation color": { look: ["terran-wet", "alien"] },
  "unusual water color": { look: ["islands", "dusk"] },
  "semi-frozen oceans": { look: ["islands", "arctic"] },
  "emerging volcanoes": { look: ["islands", "volcanic"] },
  "vibrantly colored ice": { look: ["ice-world", "rose-frost"] },
  "fiery planetary core": { look: ["asteroid", "rust"] },
};

interface StellarObject {
  text: string;
  // Words that identify the row in a description someone typed.
  keys: string[];
  look: Look;
}

// The Stellar Object rows, in table order.
const STELLAR_OBJECTS: StellarObject[] = [
  { text: "smoldering red star", keys: ["red"], look: ["star", "red"] },
  { text: "glowing orange star", keys: ["orange"], look: ["star", "orange"] },
  { text: "burning yellow star", keys: ["yellow"], look: ["star", "yellow"] },
  { text: "blazing blue star", keys: ["blue"], look: ["star", "blue"] },
  {
    text: "young star incubating in a molecular cloud",
    keys: ["young", "molecular"],
    look: ["star", "yellow"],
  },
  {
    text: "white dwarf shining with spectral light",
    keys: ["white dwarf", "white"],
    look: ["star", "white"],
  },
  {
    text: "corrupted star radiating with unnatural light",
    keys: ["corrupt", "unnatural"],
    look: ["star", "corrupted"],
  },
  {
    text: "neutron star surrounded by intense magnetic fields",
    keys: ["neutron", "magnet"],
    look: ["star", "blue"],
  },
  {
    text: "two stars in close orbit connected by fiery tendrils of energy",
    keys: ["two stars", "binary"],
    look: ["binary-star", "yellow-and-red"],
  },
  {
    text: "black hole allows nothing to escape",
    keys: ["black hole"],
    look: ["black-hole", "fire"],
  },
  {
    text: "hypergiant star generating turbulent solar winds",
    keys: ["hypergiant", "giant"],
    look: ["star", "red"],
  },
  {
    text: "artificial star constructed by a long-dead civilization",
    keys: ["artificial"],
    look: ["artificial-star", "blue-white"],
  },
  {
    text: "unstable star showing signs of impending supernova",
    keys: ["unstable", "supernova"],
    look: ["star", "red"],
  },
];

interface RegionLook {
  // A space colour scheme, shared by the sector's icon and its map.
  space: SpacePaletteId;
  stars: number;
}

// Busier, brighter space nearer settled worlds.
const REGIONS: Record<string, RegionLook> = {
  terminus: { space: "ice", stars: 0.75 },
  outlands: { space: "sunset", stars: 0.5 },
  expanse: { space: "orchid", stars: 0.3 },
  void: { space: "gold", stars: 0.12 },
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
  return { planet: planet(row?.look ?? ["star", "yellow"], seed) };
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
