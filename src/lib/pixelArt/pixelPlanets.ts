// Turns a few saved settings into shader layers, then draws them with the
// shared engine. Each type is a stack of layers in planet units (the planet
// spans 0 to 100); clouds and rings are shared layers added on top.
import {
  BASE_PARAMS,
  CLOUD_LAYER,
  LIGHT,
  LayerDef,
  PLANET_LAYERS,
  PLANET_UNITS,
  Rect,
  SHADERS,
  SPACE_PARAMS,
} from "./pixelArtData";
import {
  CLOUD_TYPES,
  GeneratedPlanet,
  PaletteId,
  PlanetType,
  RING_TYPES,
} from "./pixelArtSettings";
import { getPixelEngine } from "./pixelEngine";
import {
  BINARY_PAIRS,
  CLOUDS,
  PlanetPalette,
  RINGS,
  SPACE_PALETTES,
  SUNS,
  hexToRgb,
  hexToVec,
  planetPalette,
} from "./pixelPalettes";
import { mulberry32 } from "./random";

// The settings plus how many canvas pixels the planet spans, and whether a
// sector's patch of space is a disc, as on a map, rather than filling its
// square.
export interface PlanetDrawState extends GeneratedPlanet {
  pixels: number;
  round?: boolean;
}

interface Layer extends LayerDef {
  rect: Rect;
}

// A ring reaches 1.8 planet radii, so ringed planets draw into a wider box.
const RING = { inner: 1.3, outer: 1.8, perspective: 3.2 };
const RING_VIEW: Rect = [-40, -40, 140, 140];
const STAR_VIEW: Rect = [-25, -25, 125, 125];
const VIEWS: Partial<Record<PlanetType, Rect>> = {
  "black-hole": [-50, -50, 150, 150],
  star: STAR_VIEW,
  "binary-star": STAR_VIEW,
  "artificial-star": STAR_VIEW,
  nebula: PLANET_UNITS,
};

// The two suns of a binary star: their size, and how far each circles from
// the middle.
const BINARY_BODIES = [
  { scale: 0.56, offset: -17 },
  { scale: 0.4, offset: 26 },
];

const hasRing = (st: GeneratedPlanet) => st.ring && RING_TYPES.has(st.type);
const hasClouds = (st: GeneratedPlanet) =>
  st.clouds && CLOUD_TYPES.has(st.type);

function paletteOf(st: GeneratedPlanet): PlanetPalette | undefined {
  if (st.type === "star" || st.type === "binary-star" || st.type === "nebula") {
    return undefined;
  }
  return planetPalette(st.type, st.palette);
}

function recolour(layers: Layer[], palette: PlanetPalette) {
  for (const layer of layers) {
    const colors = palette.layers[layer.name];
    if (!colors) continue;
    if (Array.isArray(colors)) layer.params.colors = hexToVec(colors);
    else {
      for (const [key, value] of Object.entries(colors)) {
        layer.params[key] = hexToVec(value);
      }
    }
  }
}

function buildLayers(st: PlanetDrawState): Layer[] {
  if (st.type === "binary-star" || st.type === "nebula") return [];
  const rng = mulberry32(st.seed);
  const seed = (st.seed % 1000) / 100;
  // Cloud cover and ring tilt come from the seed, so variants differ.
  const cover = 0.38 + rng() * 0.26;
  const ringTilt = 0.15 + rng() * 0.55;
  const layer = (def: LayerDef, rect = def.rect ?? PLANET_UNITS): Layer => ({
    ...def,
    rect,
    params: { ...BASE_PARAMS, ...def.params, seed },
  });
  const layers = PLANET_LAYERS[st.type].map((def) => layer(def));

  const palette = paletteOf(st);
  if (palette) recolour(layers, palette);
  if (st.type === "star") {
    const sun = SUNS[st.palette as PaletteId<"star">] ?? SUNS.yellow;
    const [blobs, face, flares] = layers;
    blobs.params.colors = hexToVec([sun.blob]);
    face.params.colors = hexToVec(sun.star);
    flares.params.colors = hexToVec(sun.flare);
  }

  if (hasClouds(st)) {
    const clouds = layer(CLOUD_LAYER);
    clouds.params.cloud_cover = cover;
    clouds.params.colors = hexToVec(
      palette?.cloud ?? CLOUDS[st.type] ?? CLOUDS["terran-wet"] ?? [],
    );
    layers.push(clouds);
  }

  if (hasRing(st)) {
    const ring = RINGS[palette?.ring ?? "tan"];
    layers.push({
      name: "Ring",
      shader: "ring",
      rect: RING_VIEW,
      params: {
        rotation: ringTilt,
        perspective: RING.perspective,
        planet_r: 50 / (RING_VIEW[2] - RING_VIEW[0]),
        ring_inner: RING.inner,
        ring_outer: RING.outer,
        light_origin: LIGHT,
        colors: hexToVec(ring.colors),
        dark_colors: hexToVec(ring.dark),
        seed,
      },
      loop: 1,
    });
  }

  for (const l of layers) {
    l.params.pixels = (st.pixels * (l.rect[2] - l.rect[0])) / 100;
  }
  return layers;
}

export function extentOf(st: GeneratedPlanet): Rect {
  if (hasRing(st)) return RING_VIEW;
  const view = VIEWS[st.type];
  if (view) return view;
  const rects = PLANET_LAYERS[st.type as keyof typeof PLANET_LAYERS].map(
    (l) => l.rect ?? PLANET_UNITS,
  );
  return [
    Math.min(...rects.map((r) => r[0])),
    Math.min(...rects.map((r) => r[1])),
    Math.max(...rects.map((r) => r[2])),
    Math.max(...rects.map((r) => r[3])),
  ];
}

// The canvas size the planet draws into, for st.pixels across the planet.
export function planetSize(st: PlanetDrawState): [number, number] {
  const e = extentOf(st);
  return [
    Math.round((st.pixels * (e[2] - e[0])) / 100),
    Math.round((st.pixels * (e[3] - e[1])) / 100),
  ];
}

// Moves the layers to loop position t (0 to 1).
function setFrame(layers: Layer[], t: number) {
  for (const layer of layers) {
    if (layer.loop) layer.params.time = t * layer.loop;
    if (layer.spin) layer.params.rotation = t * layer.spin;
  }
}

function drawStack(
  layers: Layer[],
  extent: Rect,
  scale: number,
  // Moves each layer, for a body drawn away from the planet's own spot.
  place?: (rect: Rect) => Rect,
) {
  const engine = getPixelEngine();
  if (!engine) return;
  for (const layer of layers) {
    const r = place ? place(layer.rect) : layer.rect;
    const width = Math.round((r[2] - r[0]) * scale);
    if (place) layer.params.pixels = width;
    engine.drawLayer(
      SHADERS[layer.shader],
      layer.params,
      Math.round((r[0] - extent[0]) * scale),
      Math.round((r[1] - extent[1]) * scale),
      width,
      Math.round((r[3] - r[1]) * scale),
    );
  }
}

// Two suns circling each other once a loop, the nearer drawn last.
function binaryStarDrawer(st: PlanetDrawState, extent: Rect) {
  const pair =
    BINARY_PAIRS[st.palette as PaletteId<"binary-star">] ??
    BINARY_PAIRS["yellow-and-red"];
  const phase = ((st.seed % 360) / 360) * 2 * Math.PI;
  const bodies = BINARY_BODIES.map((body, i) => ({
    ...body,
    layers: buildLayers({
      ...st,
      type: "star",
      seed: st.seed + i * 101,
      palette: pair[i],
    }),
  }));
  return (t: number) => {
    const angle = 2 * Math.PI * t + phase;
    const placed = bodies
      .map((body) => ({
        ...body,
        x: 50 + body.offset * Math.cos(angle),
        y: 50 + body.offset * Math.sin(angle) * 0.3,
        z: body.offset * Math.sin(angle),
      }))
      .sort((a, b) => a.z - b.z);
    for (const body of placed) {
      setFrame(body.layers, t);
      drawStack(
        body.layers,
        extent,
        st.pixels / 100,
        (rect) =>
          rect.map(
            (v, k) => (k % 2 === 0 ? body.x : body.y) + (v - 50) * body.scale,
          ) as Rect,
      );
    }
  };
}

// Prepares a planet once, then draws it at any loop position t (0 to 1) into
// ctx at (dx, dy), one canvas pixel per planet pixel. A planet saved still
// always draws its first frame. The drawer returns false when there is no
// WebGL2 to draw with.
export function planetDrawer(st: PlanetDrawState) {
  if (st.type === "nebula") {
    return (
      _t: number,
      ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
      dx = 0,
      dy = 0,
    ) => drawNebula(st, ctx, dx, dy);
  }
  const extent = extentOf(st);
  const [width, height] = planetSize(st);
  let drawFrame: (t: number) => void;
  if (st.type === "binary-star") drawFrame = binaryStarDrawer(st, extent);
  else {
    const layers = buildLayers(st);
    drawFrame = (t) => {
      setFrame(layers, t);
      drawStack(layers, extent, st.pixels / 100);
    };
  }
  return (
    t: number,
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    dx = 0,
    dy = 0,
  ): boolean => {
    const engine = getPixelEngine();
    if (!engine) return false;
    engine.clear(width, height);
    ctx.clearRect(dx, dy, width, height);
    drawFrame(st.animate ? t : 0);
    ctx.drawImage(engine.canvas, 0, 0, width, height, dx, dy, width, height);
    return true;
  };
}

const css = (c: number[], alpha = 1) =>
  `rgb(${c.map((v) => Math.round(v * 255)).join(" ")} / ${alpha})`;

// A square patch of space, or a disc of it where st.round, from the same
// dust and nebula shaders and colour schemes as a map's space background,
// with a few stars over it, drawn as one still frame.
function drawNebula(
  st: PlanetDrawState,
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  dx: number,
  dy: number,
): boolean {
  const engine = getPixelEngine();
  if (!engine) return false;
  const size = st.pixels;
  const scheme =
    SPACE_PALETTES[st.palette as keyof typeof SPACE_PALETTES] ??
    SPACE_PALETTES.dusk;
  const palette = scheme.map(hexToRgb);
  const rng = mulberry32(st.seed);
  const base = {
    pixels: size,
    should_tile: false,
    reduce_background: false,
    uv_correct: [1, 1],
    world_offset: [0, 0],
  };

  ctx.clearRect(dx, dy, size, size);
  ctx.save();
  if (st.round) {
    // A pixel-stepped circle, so its edge stays as crisp as a planet's.
    ctx.beginPath();
    const radius = size / 2;
    for (let y = 0; y < size; y++) {
      const offset = y + 0.5 - radius;
      const half = Math.round(
        Math.sqrt(Math.max(0, radius ** 2 - offset ** 2)),
      );
      if (half > 0) ctx.rect(dx + radius - half, dy + y, half * 2, 1);
    }
    ctx.clip();
  }
  ctx.fillStyle = css(palette[0]);
  ctx.fillRect(dx, dy, size, size);
  engine.setGradient(palette.slice(1));
  engine.clear(size, size);
  engine.drawLayer(
    SHADERS.starStuff,
    { ...SPACE_PARAMS.starStuff, ...base, seed: 1 + rng() * 9 },
    0,
    0,
    size,
    size,
  );
  ctx.drawImage(engine.canvas, 0, 0, size, size, dx, dy, size, size);
  engine.clear(size, size);
  engine.drawLayer(
    SHADERS.nebulae,
    {
      ...SPACE_PARAMS.nebulae,
      ...base,
      seed: 1 + rng() * 9,
      background_color: [...palette[0], 1],
    },
    0,
    0,
    size,
    size,
  );
  ctx.drawImage(engine.canvas, 0, 0, size, size, dx, dy, size, size);
  // A scatter of small stars and two plus-shaped bright ones.
  const bright = palette[palette.length - 1];
  for (let i = 0; i < Math.round(size / 4); i++) {
    ctx.fillStyle = css(bright, 0.5 + rng() * 0.5);
    ctx.fillRect(
      dx + Math.floor(rng() * size),
      dy + Math.floor(rng() * size),
      1,
      1,
    );
  }
  const arm = Math.max(1, Math.round(size / 48));
  for (let i = 0; i < 2; i++) {
    const x = dx + Math.floor(size * (0.2 + rng() * 0.6));
    const y = dy + Math.floor(size * (0.2 + rng() * 0.6));
    ctx.fillStyle = css(bright, 0.8);
    ctx.fillRect(x - arm, y, arm * 2 + 1, 1);
    ctx.fillRect(x, y - arm, 1, arm * 2 + 1);
    ctx.fillStyle = css(bright.map((v) => 0.6 + v * 0.4));
    ctx.fillRect(x, y, 1, 1);
  }
  ctx.restore();
  return true;
}
