// Draws a planet's whole loop as one strip of frames, side by side. Shared by
// the sprite worker and the main thread, which draws only where the worker
// cannot.
import { GeneratedPlanet, STILL_TYPES } from "./pixelArtSettings";
import { PlanetDrawState, planetDrawer, planetSize } from "./pixelPlanets";

const FRAMES = 48;

export interface PlanetStripSize {
  width: number;
  height: number;
  frames: number;
}

// The size of one frame, and how many frames the loop has. A still planet
// has one.
export function planetStripSize(state: PlanetDrawState): PlanetStripSize {
  const [width, height] = planetSize(state);
  return { width, height, frames: planetFrames(state) };
}

function planetFrames(planet: GeneratedPlanet) {
  return planet.animate && !STILL_TYPES.has(planet.type) ? FRAMES : 1;
}

// Draws the strip onto canvas, which must be frames times one frame wide,
// waiting on pause between frames where one is given. False when there is
// no WebGL2 to draw with.
export async function drawPlanetStrip(
  state: PlanetDrawState,
  canvas: HTMLCanvasElement | OffscreenCanvas,
  pause?: () => Promise<void>,
): Promise<boolean> {
  const { width, frames } = planetStripSize(state);
  const ctx = canvas.getContext("2d") as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
  if (!ctx) return false;
  const draw = planetDrawer(state);
  for (let i = 0; i < frames; i++) {
    if (i > 0 && pause) await pause();
    if (!draw(i / frames, ctx, i * width, 0)) return false;
  }
  return true;
}
