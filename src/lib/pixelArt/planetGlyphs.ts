import { IconColors, RequiredIconDefinition } from "types/Icon.type";

import { PlanetType } from "./pixelArtSettings";

// The glyph shown for a generated planet wherever it cannot be drawn: by
// browsers without WebGL2, and by older builds, which read only the glyph.
// One fixed glyph per type, so the glyph changes only with the planet.
const PLANET_GLYPHS: Record<PlanetType, RequiredIconDefinition> = {
  "terran-wet": { key: "GiWorld", color: IconColors.Green },
  "terran-dry": { key: "GiWorld", color: IconColors.Brown },
  islands: { key: "GiWorld", color: IconColors.Blue },
  "no-atmosphere": { key: "GiPlanetCore", color: IconColors.Grey },
  "gas-giant": { key: "GiRingedPlanet", color: IconColors.Orange },
  "ice-world": { key: "GiWorld", color: IconColors.White },
  "lava-world": { key: "GiPlanetCore", color: IconColors.Red },
  asteroid: { key: "GiAsteroid", color: IconColors.Grey },
  "black-hole": { key: "GiBlackHoleBolas", color: IconColors.Purple },
  galaxy: { key: "GiGalaxy", color: IconColors.Purple },
  star: { key: "GiSun", color: IconColors.Yellow },
  "binary-star": { key: "GiSun", color: IconColors.Yellow },
  "artificial-star": { key: "GiSun", color: IconColors.White },
  nebula: { key: "GiGalaxy", color: IconColors.Blue },
};

export function getPlanetGlyph(type: PlanetType): RequiredIconDefinition {
  return PLANET_GLYPHS[type];
}
