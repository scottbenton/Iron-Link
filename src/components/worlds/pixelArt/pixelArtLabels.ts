import type { TFunction } from "i18next";

import {
  type PaletteId,
  type PlanetType,
  SPACE_PALETTE_IDS,
} from "lib/pixelArt/pixelArtSettings";

export function getPlanetTypeLabel(t: TFunction, type: PlanetType): string {
  switch (type) {
    case "terran-wet":
      return t("worlds.pixel-art.type-terran-wet", "Terran");
    case "terran-dry":
      return t("worlds.pixel-art.type-terran-dry", "Desert");
    case "islands":
      return t("worlds.pixel-art.type-islands", "Islands");
    case "no-atmosphere":
      return t("worlds.pixel-art.type-no-atmosphere", "Barren");
    case "gas-giant":
      return t("worlds.pixel-art.type-gas-giant", "Gas giant");
    case "ice-world":
      return t("worlds.pixel-art.type-ice-world", "Ice world");
    case "lava-world":
      return t("worlds.pixel-art.type-lava-world", "Lava world");
    case "asteroid":
      return t("worlds.pixel-art.type-asteroid", "Asteroid");
    case "black-hole":
      return t("worlds.pixel-art.type-black-hole", "Black hole");
    case "galaxy":
      return t("worlds.pixel-art.type-galaxy", "Galaxy");
    case "star":
      return t("worlds.pixel-art.type-star", "Star");
    case "binary-star":
      return t("worlds.pixel-art.type-binary-star", "Binary star");
    case "artificial-star":
      return t("worlds.pixel-art.type-artificial-star", "Artificial star");
    case "nebula":
      return t("worlds.pixel-art.type-nebula", "Nebula");
  }
}

export type PaletteLabels = {
  [T in PlanetType]: Record<PaletteId<T>, string>;
};

// The names of every type's colour choices, by palette id.
export function getPaletteLabels(t: TFunction): PaletteLabels {
  return {
    "terran-wet": {
      earth: t("worlds.pixel-art.palette-terran-wet-earth", "Earth"),
      autumn: t("worlds.pixel-art.palette-terran-wet-autumn", "Autumn"),
      swamp: t("worlds.pixel-art.palette-terran-wet-swamp", "Swamp"),
      steppe: t("worlds.pixel-art.palette-terran-wet-steppe", "Steppe"),
      alien: t("worlds.pixel-art.palette-terran-wet-alien", "Alien"),
      teal: t("worlds.pixel-art.palette-terran-wet-teal", "Teal"),
    },
    "terran-dry": {
      rust: t("worlds.pixel-art.palette-terran-dry-rust", "Rust"),
      dune: t("worlds.pixel-art.palette-terran-dry-dune", "Dune"),
      ash: t("worlds.pixel-art.palette-terran-dry-ash", "Ash"),
      copper: t("worlds.pixel-art.palette-terran-dry-copper", "Copper"),
      frost: t("worlds.pixel-art.palette-terran-dry-frost", "Frost"),
      sulfur: t("worlds.pixel-art.palette-terran-dry-sulfur", "Sulfur"),
      painted: t("worlds.pixel-art.palette-terran-dry-painted", "Painted"),
    },
    islands: {
      tropical: t("worlds.pixel-art.palette-islands-tropical", "Tropical"),
      coral: t("worlds.pixel-art.palette-islands-coral", "Coral"),
      volcanic: t("worlds.pixel-art.palette-islands-volcanic", "Volcanic"),
      dusk: t("worlds.pixel-art.palette-islands-dusk", "Dusk"),
      arctic: t("worlds.pixel-art.palette-islands-arctic", "Arctic"),
      toxic: t("worlds.pixel-art.palette-islands-toxic", "Toxic"),
    },
    "no-atmosphere": {
      "grey-moon": t(
        "worlds.pixel-art.palette-no-atmosphere-grey-moon",
        "Grey moon",
      ),
      dusty: t("worlds.pixel-art.palette-no-atmosphere-dusty", "Dusty"),
      rust: t("worlds.pixel-art.palette-no-atmosphere-rust", "Rust"),
      pale: t("worlds.pixel-art.palette-no-atmosphere-pale", "Pale"),
      ochre: t("worlds.pixel-art.palette-no-atmosphere-ochre", "Ochre"),
      basalt: t("worlds.pixel-art.palette-no-atmosphere-basalt", "Basalt"),
    },
    "gas-giant": {
      saturn: t("worlds.pixel-art.palette-gas-giant-saturn", "Saturn"),
      cream: t("worlds.pixel-art.palette-gas-giant-cream", "Cream"),
      neptune: t("worlds.pixel-art.palette-gas-giant-neptune", "Neptune"),
      mint: t("worlds.pixel-art.palette-gas-giant-mint", "Mint"),
      amethyst: t("worlds.pixel-art.palette-gas-giant-amethyst", "Amethyst"),
      crimson: t("worlds.pixel-art.palette-gas-giant-crimson", "Crimson"),
    },
    "ice-world": {
      glacier: t("worlds.pixel-art.palette-ice-world-glacier", "Glacier"),
      "teal-ice": t("worlds.pixel-art.palette-ice-world-teal-ice", "Teal ice"),
      "rose-frost": t(
        "worlds.pixel-art.palette-ice-world-rose-frost",
        "Rose frost",
      ),
      methane: t("worlds.pixel-art.palette-ice-world-methane", "Methane"),
      algae: t("worlds.pixel-art.palette-ice-world-algae", "Algae"),
      "deep-blue": t(
        "worlds.pixel-art.palette-ice-world-deep-blue",
        "Deep blue",
      ),
    },
    "lava-world": {
      molten: t("worlds.pixel-art.palette-lava-world-molten", "Molten"),
      basalt: t("worlds.pixel-art.palette-lava-world-basalt", "Basalt"),
      sulfur: t("worlds.pixel-art.palette-lava-world-sulfur", "Sulfur"),
      "blue-fire": t(
        "worlds.pixel-art.palette-lava-world-blue-fire",
        "Blue fire",
      ),
      ash: t("worlds.pixel-art.palette-lava-world-ash", "Ash"),
      venom: t("worlds.pixel-art.palette-lava-world-venom", "Venom"),
    },
    asteroid: {
      stone: t("worlds.pixel-art.palette-asteroid-stone", "Stone"),
      clay: t("worlds.pixel-art.palette-asteroid-clay", "Clay"),
      rust: t("worlds.pixel-art.palette-asteroid-rust", "Rust"),
      iron: t("worlds.pixel-art.palette-asteroid-iron", "Iron"),
      ice: t("worlds.pixel-art.palette-asteroid-ice", "Ice"),
      gold: t("worlds.pixel-art.palette-asteroid-gold", "Gold"),
    },
    "black-hole": {
      fire: t("worlds.pixel-art.palette-black-hole-fire", "Fire"),
      blue: t("worlds.pixel-art.palette-black-hole-blue", "Blue"),
      violet: t("worlds.pixel-art.palette-black-hole-violet", "Violet"),
      red: t("worlds.pixel-art.palette-black-hole-red", "Red"),
      teal: t("worlds.pixel-art.palette-black-hole-teal", "Teal"),
      "white-gold": t(
        "worlds.pixel-art.palette-black-hole-white-gold",
        "White gold",
      ),
    },
    galaxy: {
      classic: t("worlds.pixel-art.palette-galaxy-classic", "Classic"),
      blue: t("worlds.pixel-art.palette-galaxy-blue", "Blue"),
      rose: t("worlds.pixel-art.palette-galaxy-rose", "Rose"),
      gold: t("worlds.pixel-art.palette-galaxy-gold", "Gold"),
      violet: t("worlds.pixel-art.palette-galaxy-violet", "Violet"),
      teal: t("worlds.pixel-art.palette-galaxy-teal", "Teal"),
    },
    star: {
      yellow: t("worlds.pixel-art.palette-star-yellow", "Yellow"),
      blue: t("worlds.pixel-art.palette-star-blue", "Blue"),
      red: t("worlds.pixel-art.palette-star-red", "Red"),
      white: t("worlds.pixel-art.palette-star-white", "White"),
      orange: t("worlds.pixel-art.palette-star-orange", "Orange"),
      corrupted: t("worlds.pixel-art.palette-star-corrupted", "Corrupted"),
    },
    "binary-star": {
      "yellow-and-red": t(
        "worlds.pixel-art.palette-binary-star-yellow-and-red",
        "Yellow and red",
      ),
      "blue-and-white": t(
        "worlds.pixel-art.palette-binary-star-blue-and-white",
        "Blue and white",
      ),
      "orange-and-red": t(
        "worlds.pixel-art.palette-binary-star-orange-and-red",
        "Orange and red",
      ),
    },
    "artificial-star": {
      "blue-white": t(
        "worlds.pixel-art.palette-artificial-star-blue-white",
        "Blue white",
      ),
      white: t("worlds.pixel-art.palette-artificial-star-white", "White"),
      "ice-blue": t(
        "worlds.pixel-art.palette-artificial-star-ice-blue",
        "Ice blue",
      ),
      gold: t("worlds.pixel-art.palette-artificial-star-gold", "Gold"),
      emerald: t("worlds.pixel-art.palette-artificial-star-emerald", "Emerald"),
      violet: t("worlds.pixel-art.palette-artificial-star-violet", "Violet"),
      porcelain: t(
        "worlds.pixel-art.palette-artificial-star-porcelain",
        "Porcelain",
      ),
      cyan: t("worlds.pixel-art.palette-artificial-star-cyan", "Cyan"),
    },
    // The same schemes, numbered the same way, as space backgrounds.
    nebula: Object.fromEntries(
      SPACE_PALETTE_IDS.map((palette, index) => [
        palette,
        t("worlds.maps.space.colour-scheme", "Colour scheme {{number}}", {
          number: index + 1,
        }),
      ]),
    ) as Record<PaletteId<"nebula">, string>,
  };
}
