// A planet's whole loop as one strip of frames, drawn once and then played
// by copying a frame at a time, so a list of animated icons costs a canvas
// copy per frame rather than a stack of shader passes.
import { GeneratedPlanet } from "./pixelArtSettings";
import { drawPlanet, planetSize } from "./pixelPlanets";

export const LOOP_MS = 10_000;
const FRAMES = 48;
const CACHE_LIMIT = 200;

export interface PlanetSprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  frames: number;
}

const cache = new Map<string, PlanetSprite | null>();

// The strip for a planet drawn pixels across, or null without WebGL2. A
// still planet has one frame.
export function getPlanetSprite(
  planet: GeneratedPlanet,
  pixels: number,
): PlanetSprite | null {
  const state = { ...planet, pixels };
  const key = JSON.stringify(state);
  if (cache.has(key)) {
    const hit = cache.get(key) ?? null;
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  const [width, height] = planetSize(state);
  const frames = planet.animate ? FRAMES : 1;
  const canvas = document.createElement("canvas");
  canvas.width = width * frames;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  let sprite: PlanetSprite | null = null;
  if (ctx) {
    sprite = { canvas, width, height, frames };
    for (let i = 0; i < frames; i++) {
      if (!drawPlanet(state, i / frames, ctx, i * width, 0)) {
        sprite = null;
        break;
      }
    }
  }
  cache.set(key, sprite);
  while (cache.size > CACHE_LIMIT) {
    cache.delete(cache.keys().next().value as string);
  }
  return sprite;
}

// Copies the frame for time now (in ms) into ctx at its top left.
export function drawSpriteFrame(
  sprite: PlanetSprite,
  ctx: CanvasRenderingContext2D,
  now: number,
) {
  const frame = Math.floor(((now % LOOP_MS) / LOOP_MS) * sprite.frames);
  ctx.clearRect(0, 0, sprite.width, sprite.height);
  ctx.drawImage(
    sprite.canvas,
    frame * sprite.width,
    0,
    sprite.width,
    sprite.height,
    0,
    0,
    sprite.width,
    sprite.height,
  );
}
