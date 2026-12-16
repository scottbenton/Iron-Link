import type { TFunction } from "i18next";

import { PALETTE_COUNTS, type PlanetType } from "lib/pixelArt/pixelArtSettings";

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

// The names of a type's colour choices, in the order its palette index counts.
export function getPaletteLabels(t: TFunction, type: PlanetType): string[] {
  switch (type) {
    case "terran-wet":
      return [
        t("worlds.pixel-art.palette-terran-wet-earth", "Earth"),
        t("worlds.pixel-art.palette-terran-wet-autumn", "Autumn"),
        t("worlds.pixel-art.palette-terran-wet-swamp", "Swamp"),
        t("worlds.pixel-art.palette-terran-wet-steppe", "Steppe"),
        t("worlds.pixel-art.palette-terran-wet-alien", "Alien"),
        t("worlds.pixel-art.palette-terran-wet-teal", "Teal"),
      ];
    case "terran-dry":
      return [
        t("worlds.pixel-art.palette-terran-dry-rust", "Rust"),
        t("worlds.pixel-art.palette-terran-dry-dune", "Dune"),
        t("worlds.pixel-art.palette-terran-dry-ash", "Ash"),
        t("worlds.pixel-art.palette-terran-dry-copper", "Copper"),
        t("worlds.pixel-art.palette-terran-dry-frost", "Frost"),
        t("worlds.pixel-art.palette-terran-dry-sulfur", "Sulfur"),
        t("worlds.pixel-art.palette-terran-dry-painted", "Painted"),
      ];
    case "islands":
      return [
        t("worlds.pixel-art.palette-islands-tropical", "Tropical"),
        t("worlds.pixel-art.palette-islands-coral", "Coral"),
        t("worlds.pixel-art.palette-islands-volcanic", "Volcanic"),
        t("worlds.pixel-art.palette-islands-dusk", "Dusk"),
        t("worlds.pixel-art.palette-islands-arctic", "Arctic"),
        t("worlds.pixel-art.palette-islands-toxic", "Toxic"),
      ];
    case "no-atmosphere":
      return [
        t("worlds.pixel-art.palette-no-atmosphere-grey-moon", "Grey moon"),
        t("worlds.pixel-art.palette-no-atmosphere-dusty", "Dusty"),
        t("worlds.pixel-art.palette-no-atmosphere-rust", "Rust"),
        t("worlds.pixel-art.palette-no-atmosphere-pale", "Pale"),
        t("worlds.pixel-art.palette-no-atmosphere-ochre", "Ochre"),
        t("worlds.pixel-art.palette-no-atmosphere-basalt", "Basalt"),
      ];
    case "gas-giant":
      return [
        t("worlds.pixel-art.palette-gas-giant-saturn", "Saturn"),
        t("worlds.pixel-art.palette-gas-giant-cream", "Cream"),
        t("worlds.pixel-art.palette-gas-giant-neptune", "Neptune"),
        t("worlds.pixel-art.palette-gas-giant-mint", "Mint"),
        t("worlds.pixel-art.palette-gas-giant-amethyst", "Amethyst"),
        t("worlds.pixel-art.palette-gas-giant-crimson", "Crimson"),
      ];
    case "ice-world":
      return [
        t("worlds.pixel-art.palette-ice-world-glacier", "Glacier"),
        t("worlds.pixel-art.palette-ice-world-teal-ice", "Teal ice"),
        t("worlds.pixel-art.palette-ice-world-rose-frost", "Rose frost"),
        t("worlds.pixel-art.palette-ice-world-methane", "Methane"),
        t("worlds.pixel-art.palette-ice-world-algae", "Algae"),
        t("worlds.pixel-art.palette-ice-world-deep-blue", "Deep blue"),
      ];
    case "lava-world":
      return [
        t("worlds.pixel-art.palette-lava-world-molten", "Molten"),
        t("worlds.pixel-art.palette-lava-world-basalt", "Basalt"),
        t("worlds.pixel-art.palette-lava-world-sulfur", "Sulfur"),
        t("worlds.pixel-art.palette-lava-world-blue-fire", "Blue fire"),
        t("worlds.pixel-art.palette-lava-world-ash", "Ash"),
        t("worlds.pixel-art.palette-lava-world-venom", "Venom"),
      ];
    case "asteroid":
      return [
        t("worlds.pixel-art.palette-asteroid-stone", "Stone"),
        t("worlds.pixel-art.palette-asteroid-clay", "Clay"),
        t("worlds.pixel-art.palette-asteroid-rust", "Rust"),
        t("worlds.pixel-art.palette-asteroid-iron", "Iron"),
        t("worlds.pixel-art.palette-asteroid-ice", "Ice"),
        t("worlds.pixel-art.palette-asteroid-gold", "Gold"),
      ];
    case "black-hole":
      return [
        t("worlds.pixel-art.palette-black-hole-fire", "Fire"),
        t("worlds.pixel-art.palette-black-hole-blue", "Blue"),
        t("worlds.pixel-art.palette-black-hole-violet", "Violet"),
        t("worlds.pixel-art.palette-black-hole-red", "Red"),
        t("worlds.pixel-art.palette-black-hole-teal", "Teal"),
        t("worlds.pixel-art.palette-black-hole-white-gold", "White gold"),
      ];
    case "galaxy":
      return [
        t("worlds.pixel-art.palette-galaxy-classic", "Classic"),
        t("worlds.pixel-art.palette-galaxy-blue", "Blue"),
        t("worlds.pixel-art.palette-galaxy-rose", "Rose"),
        t("worlds.pixel-art.palette-galaxy-gold", "Gold"),
        t("worlds.pixel-art.palette-galaxy-violet", "Violet"),
        t("worlds.pixel-art.palette-galaxy-teal", "Teal"),
      ];
    case "star":
      return [
        t("worlds.pixel-art.palette-star-yellow", "Yellow"),
        t("worlds.pixel-art.palette-star-blue", "Blue"),
        t("worlds.pixel-art.palette-star-red", "Red"),
        t("worlds.pixel-art.palette-star-white", "White"),
        t("worlds.pixel-art.palette-star-orange", "Orange"),
        t("worlds.pixel-art.palette-star-corrupted", "Corrupted"),
      ];
    case "binary-star":
      return [
        t(
          "worlds.pixel-art.palette-binary-star-yellow-and-red",
          "Yellow and red",
        ),
        t(
          "worlds.pixel-art.palette-binary-star-blue-and-white",
          "Blue and white",
        ),
        t(
          "worlds.pixel-art.palette-binary-star-orange-and-red",
          "Orange and red",
        ),
      ];
    case "artificial-star":
      return [
        t("worlds.pixel-art.palette-artificial-star-blue-white", "Blue white"),
        t("worlds.pixel-art.palette-artificial-star-white", "White"),
        t("worlds.pixel-art.palette-artificial-star-ice-blue", "Ice blue"),
      ];
    case "nebula":
      // The same schemes, numbered the same way, as space backgrounds.
      return Array.from({ length: PALETTE_COUNTS.nebula }, (_, index) =>
        t("worlds.maps.space.colour-scheme", "Colour scheme {{number}}", {
          number: index + 1,
        }),
      );
  }
}
