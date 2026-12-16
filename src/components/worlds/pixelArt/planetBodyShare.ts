import {
  GeneratedPlanet,
  PlanetType,
  RING_TYPES,
} from "lib/pixelArt/pixelArtSettings";

// How much of its square a planet's body takes, so every kind looks about
// the same size beside the others. A body with a ring, flares or a glowing
// disc around it is drawn smaller, so the whole picture still fits the
// square: a ring reaches 1.8 times the body's width, a star's flares 1.5
// times and a black hole's disc twice. A sector's patch of space fills its
// square, unless it is drawn as a disc, as on a map.
export const PLANET_SHARE = 0.7;
const BODY_SHARE: Record<PlanetType, number> = {
  "terran-wet": PLANET_SHARE,
  "terran-dry": PLANET_SHARE,
  islands: PLANET_SHARE,
  "no-atmosphere": PLANET_SHARE,
  "gas-giant": PLANET_SHARE,
  "ice-world": PLANET_SHARE,
  "lava-world": PLANET_SHARE,
  asteroid: 0.74,
  galaxy: 0.9,
  star: 0.6,
  "binary-star": 0.62,
  "artificial-star": 0.6,
  "black-hole": 0.46,
  nebula: 1,
};
const RINGED_BODY_SHARE = 0.54;
const ROUND_NEBULA_SHARE = 0.76;

export function getPlanetBodyShare(
  planet: GeneratedPlanet,
  round = false,
): number {
  if (planet.ring && RING_TYPES.has(planet.type)) return RINGED_BODY_SHARE;
  if (round && planet.type === "nebula") return ROUND_NEBULA_SHARE;
  return BODY_SHARE[planet.type];
}
