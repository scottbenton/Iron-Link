// Endless space from PixelSpace's dust and nebula shaders, plus pixel stars
// drawn here. Their wrap-around is turned off and a world offset added, so
// any chunk of the plane is made on demand and continues exactly where its
// neighbours end. Nothing is stored but the settings.
import { PIXEL_ART_DATA, SHADERS } from "./pixelArtData";
import { SpaceBackground } from "./pixelArtSettings";
import { getPixelEngine } from "./pixelEngine";
import { mulberry32 } from "./random";

// The side of one chunk, in space pixels.
export const SPACE_CHUNK = 256;
const BACKDROP_SHADE = 0.45;
const CHUNK_CACHE_LIMIT = 96;
const STAR_CACHE_LIMIT = 400;

type Rgb = [number, number, number];

interface Star {
  x: number;
  y: number;
  // Shape index: 0 and 1 are small, 2 and 3 big.
  shape: number;
  colour: number;
  phase: number;
}

// Plus-shaped stars from a dot up to a seven pixel cross.
const SHAPES: [number, number][][] = [
  [[0, 0]],
  [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ],
  [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [2, 0],
    [-2, 0],
    [0, 2],
    [0, -2],
  ],
  [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [2, 0],
    [-2, 0],
    [0, 2],
    [0, -2],
    [3, 0],
    [-3, 0],
    [0, 3],
    [0, -3],
    [1, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
  ],
];

export function spacePalette(palette: number): Rgb[] {
  const palettes = PIXEL_ART_DATA.spacePalettes;
  return palettes[palette] ?? palettes[0];
}

const rgba = (c: number[], alpha = 1) =>
  `rgb(${c
    .slice(0, 3)
    .map((x) => Math.round(x * 255))
    .join(" ")} / ${alpha})`;

function chunkRng(st: SpaceBackground, cx: number, cy: number) {
  let h =
    Math.imul(st.seed | 0, 374761393) ^
    Math.imul(cx | 0, 668265263) ^
    Math.imul(cy | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return mulberry32((h ^ (h >>> 16)) >>> 0);
}

const starCache = new Map<string, Star[]>();
function chunkStars(st: SpaceBackground, cx: number, cy: number): Star[] {
  const key = `${st.seed}|${st.stars}|${cx},${cy}`;
  const hit = starCache.get(key);
  if (hit) return hit;
  const T = SPACE_CHUNK;
  const rng = chunkRng(st, cx, cy);
  const stars: Star[] = [];
  const small = Math.round(((T * T) / 150) * (0.25 + 0.75 * st.stars));
  for (let i = 0; i < small; i++) {
    stars.push({
      x: Math.floor(rng() * T),
      y: Math.floor(rng() * T),
      shape: rng() < 0.85 ? 0 : 1,
      colour: 5 + Math.floor(rng() * 4),
      phase: rng(),
    });
  }
  const big = Math.max(2, Math.round((T / 20) * st.stars));
  for (let i = 0; i < big; i++) {
    stars.push({
      x: Math.floor(rng() * T),
      y: Math.floor(rng() * T),
      shape: rng() < 0.6 ? 2 : 3,
      colour: 6 + Math.floor(rng() * 3),
      phase: rng(),
    });
  }
  starCache.set(key, stars);
  while (starCache.size > STAR_CACHE_LIMIT) {
    starCache.delete(starCache.keys().next().value as string);
  }
  return stars;
}

// Draws the small or the big stars of a list with their chunk's top left at
// (left, top). With t set, each star's brightness follows its own twinkle.
function drawStars(
  ctx: CanvasRenderingContext2D,
  palette: Rgb[],
  stars: Star[],
  left: number,
  top: number,
  t: number | null,
  big: boolean,
) {
  for (const star of stars) {
    if (star.shape >= 2 !== big) continue;
    const twinkle =
      t === null
        ? 1
        : 0.55 + 0.45 * Math.abs(Math.sin((t + star.phase) * Math.PI * 2));
    const colour = palette[Math.min(8, star.colour)];
    const centre = colour.map((v) => 0.6 + v * 0.4);
    for (const [ox, oy] of SHAPES[star.shape]) {
      const edge = Math.abs(ox) + Math.abs(oy);
      ctx.fillStyle =
        edge === 0
          ? rgba(centre, twinkle)
          : rgba(colour, twinkle * (edge > 1 ? 0.55 : 0.9));
      ctx.fillRect(left + star.x + ox, top + star.y + oy, 1, 1);
    }
  }
}

function shaderParams(
  st: SpaceBackground,
  palette: Rgb[],
  cx: number,
  cy: number,
) {
  const rng = mulberry32(st.seed);
  const base = {
    pixels: SPACE_CHUNK,
    should_tile: false,
    reduce_background: false,
    uv_correct: [1, 1],
    world_offset: [cx, cy],
  };
  return {
    dust: { ...PIXEL_ART_DATA.space.starStuff, ...base, seed: 1 + rng() * 9 },
    nebula: {
      ...PIXEL_ART_DATA.space.nebulae,
      ...base,
      seed: 1 + rng() * 9,
      background_color: [...palette[0], 1],
    },
  };
}

const chunkCache = new Map<string, HTMLCanvasElement>();
function spaceChunk(st: SpaceBackground, cx: number, cy: number) {
  const key = `${st.seed}|${st.palette}|${st.stars}|${cx},${cy}`;
  const hit = chunkCache.get(key);
  if (hit) {
    chunkCache.delete(key);
    chunkCache.set(key, hit);
    return hit;
  }
  const engine = getPixelEngine();
  const T = SPACE_CHUNK;
  const canvas = document.createElement("canvas");
  canvas.width = T;
  canvas.height = T;
  const ctx = canvas.getContext("2d");
  if (!engine || !ctx) return null;
  const palette = spacePalette(st.palette);
  const { dust, nebula } = shaderParams(st, palette, cx, cy);
  engine.setGradient(palette.slice(1));
  ctx.fillStyle = rgba(palette[0]);
  ctx.fillRect(0, 0, T, T);
  engine.clear(T, T);
  engine.drawLayer(SHADERS.starStuff, dust, 0, 0, T, T);
  ctx.drawImage(engine.canvas, 0, 0, T, T, 0, 0, T, T);
  // Small stars from this chunk and its neighbours, so none is cut at an edge.
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const stars = chunkStars(st, cx + dx, cy + dy);
      drawStars(ctx, palette, stars, dx * T, dy * T, null, false);
    }
  }
  engine.clear(T, T);
  engine.drawLayer(SHADERS.nebulae, nebula, 0, 0, T, T);
  ctx.drawImage(engine.canvas, 0, 0, T, T, 0, 0, T, T);
  chunkCache.set(key, canvas);
  while (chunkCache.size > CHUNK_CACHE_LIMIT) {
    chunkCache.delete(chunkCache.keys().next().value as string);
  }
  return canvas;
}

// Paints the window of space whose top left is (x, y), in space pixels, into
// ctx at its origin, width by height. t (0 to 1) sets the big stars'
// twinkle, and null leaves them steady. Returns false without WebGL2.
export function paintSpace(
  ctx: CanvasRenderingContext2D,
  st: SpaceBackground,
  x: number,
  y: number,
  width: number,
  height: number,
  t: number | null,
): boolean {
  const T = SPACE_CHUNK;
  const cx0 = Math.floor(x / T);
  const cy0 = Math.floor(y / T);
  const cx1 = Math.floor((x + width) / T);
  const cy1 = Math.floor((y + height) / T);
  for (let cy = cy0; cy <= cy1; cy++) {
    for (let cx = cx0; cx <= cx1; cx++) {
      const chunk = spaceChunk(st, cx, cy);
      if (!chunk) return false;
      ctx.drawImage(chunk, cx * T - x, cy * T - y);
    }
  }
  // Nebulae and dust sit well back, so whatever is drawn over space stands
  // out against it; stars keep their full brightness.
  ctx.fillStyle = `rgba(0, 0, 0, ${BACKDROP_SHADE})`;
  ctx.fillRect(0, 0, width, height);
  const palette = spacePalette(st.palette);
  const twinkle = st.animate ? t : null;
  for (let cy = cy0 - 1; cy <= cy1 + 1; cy++) {
    for (let cx = cx0 - 1; cx <= cx1 + 1; cx++) {
      const stars = chunkStars(st, cx, cy);
      drawStars(ctx, palette, stars, cx * T - x, cy * T - y, twinkle, true);
    }
  }
  return true;
}
