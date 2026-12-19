// A planet's whole loop as one strip of frames, drawn once and then played
// by copying a frame at a time, so a list of animated icons costs a canvas
// copy per frame rather than a stack of shader passes. Strips are drawn in a
// worker; where the browser cannot draw there, the main thread draws them a
// frame at a time, letting the page respond between frames.
import { GeneratedPlanet } from "./pixelArtSettings";
import { PlanetDrawState } from "./pixelPlanets";
import type {
  PlanetSpriteRequest,
  PlanetSpriteResponse,
} from "./planetSprite.worker";
import { drawPlanetStrip, planetStripSize } from "./planetStrip";

export const LOOP_MS = 10_000;
// Drawn strips kept for reuse, counted in pixels (four bytes each) so a few
// large ringed strips weigh as much as many small ones: about 160 MB.
const CACHE_PIXEL_LIMIT = 40_000_000;

export interface PlanetSprite {
  image: CanvasImageSource;
  width: number;
  height: number;
  frames: number;
}

const cache = new Map<string, PlanetSprite | null>();
let cachedPixels = 0;

const pixelsOf = (sprite: PlanetSprite | null | undefined) =>
  sprite ? sprite.width * sprite.height * sprite.frames : 0;
const loading = new Map<string, Promise<PlanetSprite | null>>();

// What to draw. Only a sector's patch of space has a round form.
const stateOf = (
  planet: GeneratedPlanet,
  pixels: number,
  round: boolean,
): PlanetDrawState =>
  round && planet.type === "nebula"
    ? { ...planet, pixels, round }
    : { ...planet, pixels };

// The strip for a planet drawn pixels across if it has been drawn: null
// where it cannot be drawn, undefined while it has not been. Round asks for
// a sector as a disc, as on a map.
export function peekPlanetSprite(
  planet: GeneratedPlanet,
  pixels: number,
  round = false,
): PlanetSprite | null | undefined {
  const key = JSON.stringify(stateOf(planet, pixels, round));
  if (!cache.has(key)) return undefined;
  const hit = cache.get(key) ?? null;
  cache.delete(key);
  cache.set(key, hit);
  return hit;
}

// Draws the strip for a planet drawn pixels across, or gives null without
// WebGL2. Asking again for a planet already being drawn waits on that draw.
export function loadPlanetSprite(
  planet: GeneratedPlanet,
  pixels: number,
  round = false,
): Promise<PlanetSprite | null> {
  const state = stateOf(planet, pixels, round);
  const key = JSON.stringify(state);
  const hit = peekPlanetSprite(planet, pixels, round);
  if (hit !== undefined) return Promise.resolve(hit);
  const pending = loading.get(key);
  if (pending) return pending;
  const promise = drawInWorker(state)
    .then((bitmap) => (bitmap ? toSprite(state, bitmap) : drawHere(state)))
    .then((sprite) => {
      loading.delete(key);
      cache.set(key, sprite);
      cachedPixels += pixelsOf(sprite);
      // The newest strip always stays, however large.
      while (cachedPixels > CACHE_PIXEL_LIMIT && cache.size > 1) {
        const oldest = cache.keys().next().value as string;
        cachedPixels -= pixelsOf(cache.get(oldest));
        cache.delete(oldest);
      }
      return sprite;
    });
  loading.set(key, promise);
  return promise;
}

function toSprite(state: PlanetDrawState, image: CanvasImageSource) {
  return { image, ...planetStripSize(state) };
}

async function drawHere(state: PlanetDrawState): Promise<PlanetSprite | null> {
  if (typeof document === "undefined") return null;
  const { width, height, frames } = planetStripSize(state);
  const canvas = document.createElement("canvas");
  canvas.width = width * frames;
  canvas.height = height;
  const drawn = await drawPlanetStrip(
    state,
    canvas,
    () => new Promise((resolve) => setTimeout(resolve, 0)),
  );
  return drawn ? toSprite(state, canvas) : null;
}

// The worker, made on first use. Null where the browser has no workers or
// no OffscreenCanvas, and once the worker has failed or could not draw.
let worker: Worker | null | undefined;
let nextId = 0;
const waiting = new Map<number, (bitmap: ImageBitmap | null) => void>();

function getWorker(): Worker | null {
  if (worker !== undefined) return worker;
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") {
    worker = null;
    return worker;
  }
  try {
    worker = new Worker(new URL("./planetSprite.worker.ts", import.meta.url), {
      type: "module",
    });
  } catch {
    worker = null;
    return worker;
  }
  worker.onmessage = (event: MessageEvent<PlanetSpriteResponse>) => {
    const { id, bitmap } = event.data;
    // A worker that cannot draw one planet cannot draw any.
    if (!bitmap) stopWorker();
    waiting.get(id)?.(bitmap);
    waiting.delete(id);
  };
  worker.onerror = () => stopWorker();
  return worker;
}

function stopWorker() {
  worker?.terminate();
  worker = null;
  for (const answer of waiting.values()) answer(null);
  waiting.clear();
}

// The strip drawn in the worker, or null where it could not be.
function drawInWorker(state: PlanetDrawState): Promise<ImageBitmap | null> {
  const target = getWorker();
  if (!target) return Promise.resolve(null);
  const id = nextId++;
  return new Promise((resolve) => {
    waiting.set(id, resolve);
    const request: PlanetSpriteRequest = { id, state };
    target.postMessage(request);
  });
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
    sprite.image,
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
