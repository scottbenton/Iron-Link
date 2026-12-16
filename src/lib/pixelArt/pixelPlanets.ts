// Turns a few saved settings into Deep-Fold's layer parameters, then draws
// them with the shared engine. Each type is a stack of shader layers in
// planet units (the planet spans 0 to 100); clouds and rings are shared
// layers added on top.
import { PIXEL_ART_DATA, SHADERS, ShaderName } from "./pixelArtData";
import {
  CLOUD_TYPES,
  GeneratedPlanet,
  PlanetType,
  RING_TYPES,
} from "./pixelArtSettings";
import { UniformParams, getPixelEngine } from "./pixelEngine";
import { BINARY_PAIRS, PALETTES, RINGS, SUNS, hexToVec } from "./pixelPalettes";
import { mulberry32 } from "./random";
import { SPACE_PALETTES } from "./spacePalettes";

type Rect = [number, number, number, number];

// The settings plus how many canvas pixels the planet spans, and whether a
// sector's patch of space is a disc, as on a map, rather than filling its
// square.
export interface PlanetDrawState extends GeneratedPlanet {
  pixels: number;
  round?: boolean;
}

interface Layer {
  name: string;
  shader: ShaderName;
  rect: Rect;
  params: UniformParams;
}

const DATA_NAMES: Record<
  Exclude<PlanetType, "binary-star" | "artificial-star" | "nebula">,
  string
> = {
  "terran-wet": "Terran Wet",
  "terran-dry": "Terran Dry",
  islands: "Islands",
  "no-atmosphere": "No Atmosphere",
  "gas-giant": "Gas Giant",
  "ice-world": "Ice World",
  "lava-world": "Lava World",
  asteroid: "Asteroid",
  "black-hole": "Black Hole",
  galaxy: "Galaxy",
  star: "Star",
};

// A ring reaches 1.8 planet radii, so ringed planets draw into a wider box.
const RING = { inner: 1.3, outer: 1.8, perspective: 3.2 };
const RING_VIEW: Rect = [-40, -40, 140, 140];
const STAR_VIEW: Rect = [-25, -25, 125, 125];
const VIEWS: Partial<Record<PlanetType, Rect>> = {
  "black-hole": [-50, -50, 150, 150],
  star: STAR_VIEW,
  "binary-star": STAR_VIEW,
  "artificial-star": STAR_VIEW,
  nebula: [0, 0, 100, 100],
};
const DEFAULT_LIGHT = [0.39, 0.39];

const flat4 = (colors: number[][]) =>
  colors.flatMap((c) => [c[0], c[1], c[2], c[3] ?? 1]);

const hasRing = (st: GeneratedPlanet) => st.ring && RING_TYPES.has(st.type);
const hasClouds = (st: GeneratedPlanet) =>
  st.clouds && CLOUD_TYPES.has(st.type);

function sourceLayers(type: PlanetType) {
  if (type === "artificial-star") {
    const blobs = PIXEL_ART_DATA.planets.Star.find((l) => l.name === "Blobs");
    if (!blobs) throw new Error("Star data has no Blobs layer");
    return [
      blobs,
      {
        name: "Hull",
        shader: "artificialStar" as const,
        rect: [8, 8, 92, 92] as Rect,
        params: { light_origin: [0.35, 0.32], seed: 1, time: 0 },
      },
    ];
  }
  if (type === "binary-star" || type === "nebula") return [];
  return PIXEL_ART_DATA.planets[DATA_NAMES[type]];
}

function behaviourOf(type: PlanetType) {
  if (type === "artificial-star") {
    return {
      seed: ["Blobs", "Hull"],
      random: [],
      rotation: { Blobs: 0 },
      light: [],
      loop: [
        { layer: "Blobs", param: "time", k: 200 },
        { layer: "Hull", param: "time", k: 1 },
      ],
    };
  }
  if (type === "binary-star" || type === "nebula") {
    return { seed: [], random: [], rotation: {}, light: [], loop: [] };
  }
  return PIXEL_ART_DATA.behaviour[DATA_NAMES[type]];
}

function buildLayers(st: PlanetDrawState) {
  const behaviour = behaviourOf(st.type);
  const rng = mulberry32(st.seed);
  const shaderSeed = (st.seed % 1000) / 100;
  const layers: Layer[] = sourceLayers(st.type).map((l) => ({
    name: l.name,
    shader: l.shader,
    rect: [...l.rect] as Rect,
    params: { ...l.params },
  }));
  const byName = new Map(layers.map((l) => [l.name, l]));
  for (const name of behaviour.seed) {
    const layer = byName.get(name);
    if (layer) layer.params.seed = shaderSeed;
  }
  for (const r of behaviour.random) {
    const layer = byName.get(r.layer);
    if (layer) layer.params[r.param] = r.min + rng() * (r.max - r.min);
  }
  for (const [name, offset] of Object.entries(behaviour.rotation)) {
    const layer = byName.get(name);
    if (layer) layer.params.rotation = offset;
  }
  const light =
    (behaviour.light.length > 0 &&
      (byName.get(behaviour.light[0])?.params.light_origin as number[])) ||
    DEFAULT_LIGHT;
  // Cloud cover and ring tilt come from the seed, so variants differ.
  const cover = 0.38 + rng() * 0.26;
  const ringTilt = 0.15 + rng() * 0.55;
  const loop = [...behaviour.loop];

  const palette =
    st.type === "star" || st.type === "binary-star" || st.type === "nebula"
      ? undefined
      : (PALETTES[st.type][st.palette] ?? PALETTES[st.type][0]);
  if (palette) {
    for (const [name, colors] of Object.entries(palette.layers)) {
      const layer = byName.get(name);
      if (!layer) continue;
      if (Array.isArray(colors)) layer.params.colors = hexToVec(colors);
      else {
        for (const [key, value] of Object.entries(colors)) {
          layer.params[key] = hexToVec(value);
        }
      }
    }
  }

  if (hasClouds(st)) {
    const { cloud } = PIXEL_ART_DATA;
    const name = DATA_NAMES[st.type as keyof typeof DATA_NAMES];
    const colors = palette?.cloud
      ? hexToVec(palette.cloud)
      : (cloud.colors[name] ?? cloud.colors["Terran Wet"]);
    layers.push({
      name: "SharedCloud",
      shader: cloud.shader,
      rect: [0, 0, 100, 100],
      params: {
        ...cloud.params,
        seed: shaderSeed,
        cloud_cover: cover,
        light_origin: light,
        colors,
      },
    });
    byName.set("SharedCloud", layers[layers.length - 1]);
    loop.push({ layer: "SharedCloud", param: "time", k: cloud.k });
  }

  if (hasRing(st)) {
    const ring = RINGS[palette?.ring ?? "tan"];
    layers.push({
      name: "SmoothRing",
      shader: "ring",
      rect: [...RING_VIEW],
      params: {
        rotation: ringTilt,
        perspective: RING.perspective,
        planet_r: 50 / (RING_VIEW[2] - RING_VIEW[0]),
        ring_inner: RING.inner,
        ring_outer: RING.outer,
        light_origin: light,
        colors: hexToVec(ring.colors),
        dark_colors: hexToVec(ring.dark),
        seed: shaderSeed,
        time: 0,
      },
    });
    byName.set("SmoothRing", layers[layers.length - 1]);
    loop.push({ layer: "SmoothRing", param: "time", k: 1 });
  }

  const sun = SUNS[st.palette] ?? SUNS[0];
  for (const layer of layers) {
    layer.params.pixels = (st.pixels * (layer.rect[2] - layer.rect[0])) / 100;
    if (typeof layer.params.time !== "number") layer.params.time = 0;
    if (st.type === "star") {
      if (layer.name === "Blobs") layer.params.colors = sun.blob;
      if (layer.name === "Star") layer.params.colors = flat4(sun.star);
      if (layer.name === "StarFlares") layer.params.colors = flat4(sun.flare);
    }
  }
  return { layers, byName, loop };
}

export function extentOf(st: GeneratedPlanet): Rect {
  if (hasRing(st)) return RING_VIEW;
  const view = VIEWS[st.type];
  if (view) return view;
  const rects = sourceLayers(st.type).map((l) => l.rect);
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
function drawBinaryStar(st: PlanetDrawState, t: number, extent: Rect) {
  const pair = BINARY_PAIRS[st.palette] ?? BINARY_PAIRS[0];
  const phase = ((st.seed % 360) / 360) * 2 * Math.PI;
  const angle = 2 * Math.PI * t + phase;
  const bodies = [
    { sun: pair.suns[0], scale: 0.56, offset: -17 },
    { sun: pair.suns[1], scale: 0.4, offset: 26 },
  ]
    .map((body, i) => ({
      ...body,
      i,
      x: 50 + body.offset * Math.cos(angle),
      y: 50 + body.offset * Math.sin(angle) * 0.3,
      z: body.offset * Math.sin(angle),
    }))
    .sort((a, b) => a.z - b.z);
  for (const body of bodies) {
    const { layers, byName, loop } = buildLayers({
      ...st,
      type: "star",
      seed: st.seed + body.i * 101,
      palette: body.sun,
    });
    applyLoop(loop, byName, t);
    drawStack(
      layers,
      extent,
      st.pixels / 100,
      (rect) =>
        rect.map(
          (v, k) => (k % 2 === 0 ? body.x : body.y) + (v - 50) * body.scale,
        ) as Rect,
    );
  }
}

function applyLoop(
  loop: { layer: string; param: string; k: number }[],
  byName: Map<string, Layer>,
  t: number,
) {
  for (const entry of loop) {
    const layer = byName.get(entry.layer);
    if (layer) layer.params[entry.param] = t * entry.k;
  }
}

// Draws the planet at loop position t (0 to 1) into ctx at (dx, dy), one
// canvas pixel per planet pixel. A planet saved still always draws its first
// frame. Returns false when there is no WebGL2 to draw with.
export function drawPlanet(
  st: PlanetDrawState,
  t: number,
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  dx = 0,
  dy = 0,
): boolean {
  const engine = getPixelEngine();
  if (!engine) return false;
  const time = st.animate ? t : 0;
  const extent = extentOf(st);
  const [width, height] = planetSize(st);
  engine.clear(width, height);
  ctx.clearRect(dx, dy, width, height);
  if (st.type === "nebula") {
    drawNebula(st, ctx, dx, dy);
    return true;
  }
  if (st.type === "binary-star") {
    drawBinaryStar(st, time, extent);
  } else {
    const { layers, byName, loop } = buildLayers(st);
    applyLoop(loop, byName, time);
    drawStack(layers, extent, st.pixels / 100);
  }
  ctx.drawImage(engine.canvas, 0, 0, width, height, dx, dy, width, height);
  return true;
}

// A square patch of space, or a disc of it where st.round, from the same
// dust and nebula shaders and colour schemes as a map's space background,
// with a few stars over it, drawn as one still frame.
function drawNebula(
  st: PlanetDrawState,
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  dx: number,
  dy: number,
) {
  const engine = getPixelEngine();
  if (!engine) return;
  const size = st.pixels;
  const palette = SPACE_PALETTES[st.palette] ?? SPACE_PALETTES[0];
  const rng = mulberry32(st.seed);
  const base = {
    pixels: size,
    should_tile: false,
    reduce_background: false,
    uv_correct: [1, 1],
    world_offset: [0, 0],
  };
  const css = (c: number[], alpha = 1) =>
    `rgb(${c.map((v) => Math.round(v * 255)).join(" ")} / ${alpha})`;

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
    { ...PIXEL_ART_DATA.space.starStuff, ...base, seed: 1 + rng() * 9 },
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
      ...PIXEL_ART_DATA.space.nebulae,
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
}
