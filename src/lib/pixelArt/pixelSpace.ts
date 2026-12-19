// Endless space from PixelSpace's dust and nebula shaders, plus pixel stars
// drawn here. Their wrap-around is turned off and a world offset added, so
// any chunk of the plane is made on demand and continues exactly where its
// neighbours end. Nothing is stored but the settings.
import { SHADERS, SPACE_PARAMS } from "./pixelArtData";
import { SpaceBackground, SpacePaletteId } from "./pixelArtSettings";
import { getPixelEngine } from "./pixelEngine";
import { Rgb, SPACE_PALETTES, hexToRgb } from "./pixelPalettes";
import { mulberry32 } from "./random";

// The side of one chunk, in space pixels.
export const SPACE_CHUNK = 256;
// Canvas pixels per space pixel. The dust and nebulae are drawn this many
// times finer than the space grid, keeping their shapes; stars stay one
// space pixel per dot, so they still read as pixel art.
export const SPACE_DETAIL = 2;
// Share of the plane the nebulae cover.
const NEBULA_COVER = 0.36;
// Limits on the dust and nebula colours, in OKLab, so space stays dark and
// muted behind what is drawn over it whatever the palette.
const BACKDROP_MAX_LIGHTNESS = 0.42;
const BACKDROP_CHROMA = 0.6;
const BACKGROUND_LIGHTNESS = 0.55;
// Small stars sit in the backdrop; big ones keep their full brightness.
const SMALL_STAR_ALPHA = 0.6;
// Chunks kept for reuse, unless the view needs more than this: never fewer
// than twice what the last paint used, so a large zoomed out view never
// redraws its own chunks.
const CHUNK_CACHE_LIMIT = 48;
let chunksInView = 0;
const STAR_CACHE_LIMIT = 400;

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

const spacePalettes = new Map<SpacePaletteId, Rgb[]>();
export function spacePalette(palette: SpacePaletteId): Rgb[] {
  let colours = spacePalettes.get(palette);
  if (!colours) {
    colours = SPACE_PALETTES[palette].map(hexToRgb);
    spacePalettes.set(palette, colours);
  }
  return colours;
}

const toLinear = (v: number) =>
  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const fromLinear = (v: number) =>
  Math.min(
    1,
    Math.max(0, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055),
  );

function toOklab([r, g, b]: Rgb): Rgb {
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  const l = Math.cbrt(
    0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb,
  );
  const m = Math.cbrt(
    0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb,
  );
  const s = Math.cbrt(
    0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb,
  );
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function fromOklab([L, a, b]: Rgb): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186168 * m + 1.707614701 * s,
  ].map(fromLinear) as Rgb;
}

// The palette the dust and nebulae are drawn in: the background darkened,
// the gradient held under a lightness cap and desaturated.
export function spaceBackdropPalette(palette: Rgb[]): Rgb[] {
  return palette.map((colour, i) => {
    const [L, a, b] = toOklab(colour);
    const lightness =
      i === 0 ? L * BACKGROUND_LIGHTNESS : Math.min(L, BACKDROP_MAX_LIGHTNESS);
    return fromOklab([lightness, a * BACKDROP_CHROMA, b * BACKDROP_CHROMA]);
  });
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
// (left, top), in canvas pixels, each dot SPACE_DETAIL canvas pixels wide.
// With t set, each star's brightness follows its own twinkle.
function drawStars(
  ctx: CanvasRenderingContext2D,
  palette: Rgb[],
  stars: Star[],
  left: number,
  top: number,
  t: number | null,
  big: boolean,
  alpha = 1,
) {
  for (const star of stars) {
    if (star.shape >= 2 !== big) continue;
    const twinkle =
      alpha *
      (t === null
        ? 1
        : 0.55 + 0.45 * Math.abs(Math.sin((t + star.phase) * Math.PI * 2)));
    const colour = palette[Math.min(8, star.colour)];
    const centre = colour.map((v) => 0.6 + v * 0.4);
    for (const [ox, oy] of SHAPES[star.shape]) {
      const edge = Math.abs(ox) + Math.abs(oy);
      ctx.fillStyle =
        edge === 0
          ? rgba(centre, twinkle)
          : rgba(colour, twinkle * (edge > 1 ? 0.55 : 0.9));
      const D = SPACE_DETAIL;
      ctx.fillRect(left + (star.x + ox) * D, top + (star.y + oy) * D, D, D);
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
    pixels: SPACE_CHUNK * SPACE_DETAIL,
    should_tile: false,
    reduce_background: false,
    uv_correct: [1, 1],
    world_offset: [cx, cy],
  };
  return {
    dust: { ...SPACE_PARAMS.starStuff, ...base, seed: 1 + rng() * 9 },
    nebula: {
      ...SPACE_PARAMS.nebulae,
      ...base,
      seed: 1 + rng() * 9,
      background_color: [...palette[0], 1],
      cover: NEBULA_COVER,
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
  // The chunk's side in canvas pixels.
  const T = SPACE_CHUNK * SPACE_DETAIL;
  const canvas = document.createElement("canvas");
  canvas.width = T;
  canvas.height = T;
  const ctx = canvas.getContext("2d");
  if (!engine || !ctx) return null;
  const palette = spacePalette(st.palette);
  const backdrop = spaceBackdropPalette(palette);
  const { dust, nebula } = shaderParams(st, backdrop, cx, cy);
  engine.setGradient(backdrop.slice(1));
  ctx.fillStyle = rgba(backdrop[0]);
  ctx.fillRect(0, 0, T, T);
  engine.clear(T, T);
  engine.drawLayer(SHADERS.starStuff, dust, 0, 0, T, T);
  ctx.drawImage(engine.canvas, 0, 0, T, T, 0, 0, T, T);
  // Small stars from this chunk and its neighbours, so none is cut at an edge.
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const stars = chunkStars(st, cx + dx, cy + dy);
      drawStars(
        ctx,
        palette,
        stars,
        dx * T,
        dy * T,
        null,
        false,
        SMALL_STAR_ALPHA,
      );
    }
  }
  engine.clear(T, T);
  engine.drawLayer(SHADERS.nebulae, nebula, 0, 0, T, T);
  ctx.drawImage(engine.canvas, 0, 0, T, T, 0, 0, T, T);
  chunkCache.set(key, canvas);
  while (chunkCache.size > Math.max(CHUNK_CACHE_LIMIT, chunksInView * 2)) {
    chunkCache.delete(chunkCache.keys().next().value as string);
  }
  return canvas;
}

// Paints the window of space whose top left is (x, y), width by height, in
// space pixels, into ctx at its origin, SPACE_DETAIL canvas pixels per space
// pixel. t (0 to 1) sets the big stars' twinkle, and null leaves them
// steady. Returns false without WebGL2.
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
  const D = SPACE_DETAIL;
  const cx0 = Math.floor(x / T);
  const cy0 = Math.floor(y / T);
  const cx1 = Math.floor((x + width) / T);
  const cy1 = Math.floor((y + height) / T);
  chunksInView = (cx1 - cx0 + 1) * (cy1 - cy0 + 1);
  for (let cy = cy0; cy <= cy1; cy++) {
    for (let cx = cx0; cx <= cx1; cx++) {
      const chunk = spaceChunk(st, cx, cy);
      if (!chunk) return false;
      ctx.drawImage(chunk, (cx * T - x) * D, (cy * T - y) * D);
    }
  }
  const palette = spacePalette(st.palette);
  const twinkle = st.animate ? t : null;
  for (let cy = cy0 - 1; cy <= cy1 + 1; cy++) {
    for (let cx = cx0 - 1; cx <= cx1 + 1; cx++) {
      const stars = chunkStars(st, cx, cy);
      drawStars(
        ctx,
        palette,
        stars,
        (cx * T - x) * D,
        (cy * T - y) * D,
        twinkle,
        true,
      );
    }
  }
  return true;
}
