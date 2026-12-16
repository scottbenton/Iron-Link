import {
  GeneratedPlanet,
  PlanetType,
  RING_TYPES,
} from "lib/pixelArt/pixelArtSettings";

// How much of its square a planet's body takes, so every kind looks about
// the same size beside the others. A body with a ring, flares or a glowing
// disc around it is drawn smaller, so the whole picture still fits the
// square: a ring reaches 1.8 times the body's width, a star's flares 1.5
// times and a black hole's disc twice.
const BODY_SHARE: Record<PlanetType, number> = {
  "terran-wet": 0.7,
  "terran-dry": 0.7,
  islands: 0.7,
  "no-atmosphere": 0.7,
  "gas-giant": 0.7,
  "ice-world": 0.7,
  "lava-world": 0.7,
  asteroid: 0.74,
  galaxy: 0.9,
  star: 0.6,
  "binary-star": 0.62,
  "artificial-star": 0.6,
  "black-hole": 0.46,
  nebula: 0.76,
};
const RINGED_BODY_SHARE = 0.54;

export function getPlanetBodyShare(planet: GeneratedPlanet): number {
  if (planet.ring && RING_TYPES.has(planet.type)) return RINGED_BODY_SHARE;
  return BODY_SHARE[planet.type];
}
