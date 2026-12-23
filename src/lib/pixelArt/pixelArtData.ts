// The shader layers each type is drawn from, taken from Deep-Fold's
// PixelPlanets and PixelSpace scenes (see LICENSE). Rects are in planet units,
// where the planet spans 0 to 100. Only what shapes a type's look is here:
// colours come from pixelPalettes.ts, and the seed, size and time are set as
// each frame is drawn.
import type { PlanetType } from "./pixelArtSettings";
import type { UniformParams } from "./pixelEngine";
import artificialStar from "./shaders/artificialStar.glsl?raw";
import asteroid from "./shaders/asteroid.glsl?raw";
import blackHole from "./shaders/blackHole.glsl?raw";
import blackHoleRing from "./shaders/blackHoleRing.glsl?raw";
import clouds from "./shaders/clouds.glsl?raw";
import craters from "./shaders/craters.glsl?raw";
import dryTerran from "./shaders/dryTerran.glsl?raw";
import galaxy from "./shaders/galaxy.glsl?raw";
import gasLayers from "./shaders/gasLayers.glsl?raw";
import iceLakes from "./shaders/iceLakes.glsl?raw";
import landRivers from "./shaders/landRivers.glsl?raw";
import lavaRivers from "./shaders/lavaRivers.glsl?raw";
import nebulae from "./shaders/nebulae.glsl?raw";
import noAtmosphere from "./shaders/noAtmosphere.glsl?raw";
import planetLandmass from "./shaders/planetLandmass.glsl?raw";
import planetUnder from "./shaders/planetUnder.glsl?raw";
import ring from "./shaders/ring.glsl?raw";
import star from "./shaders/star.glsl?raw";
import starBlobs from "./shaders/starBlobs.glsl?raw";
import starFlares from "./shaders/starFlares.glsl?raw";
import starStuff from "./shaders/starStuff.glsl?raw";

export const SHADERS = {
  artificialStar,
  asteroid,
  blackHole,
  blackHoleRing,
  clouds,
  craters,
  dryTerran,
  galaxy,
  gasLayers,
  iceLakes,
  landRivers,
  lavaRivers,
  nebulae,
  noAtmosphere,
  planetLandmass,
  planetUnder,
  ring,
  star,
  starBlobs,
  starFlares,
  starStuff,
};
export type ShaderName = keyof typeof SHADERS;

export type Rect = [number, number, number, number];

export interface LayerDef {
  // The name palettes recolour the layer by.
  name: string;
  shader: ShaderName;
  // Where the layer draws. The planet itself, [0, 0, 100, 100], by default.
  rect?: Rect;
  params: UniformParams;
  // How far the shader's time runs over one loop of the animation.
  loop?: number;
  // How far the layer turns over one loop, in radians.
  spin?: number;
}

// Where the light falls from, as a point on the planet's face. Clouds and
// rings take it too, so a planet's layers are all lit alike.
export const LIGHT = [0.39, 0.39];

// Set on every layer; a shader without one of these uniforms ignores it.
export const BASE_PARAMS: UniformParams = {
  should_dither: true,
  dither_size: 2,
  light_origin: LIGHT,
};

export const PLANET_UNITS: Rect = [0, 0, 100, 100];

const STAR_BLOBS: LayerDef = {
  name: "Blobs",
  shader: "starBlobs",
  rect: [-50, -50, 150, 150],
  params: {
    time_speed: 0.05,
    circle_amount: 2,
    circle_size: 1,
    size: 4.93,
    OCTAVES: 4,
  },
  loop: 200,
};

export const PLANET_LAYERS: Record<
  Exclude<PlanetType, "binary-star" | "nebula">,
  LayerDef[]
> = {
  "terran-wet": [
    {
      name: "Land",
      shader: "landRivers",
      params: {
        time_speed: 0.1,
        dither_size: 3.951,
        light_border_1: 0.287,
        light_border_2: 0.476,
        river_cutoff: 0.368,
        size: 4.6,
        OCTAVES: 6,
      },
      loop: 100,
    },
  ],
  "terran-dry": [
    {
      name: "Land",
      shader: "dryTerran",
      params: {
        light_distance1: 0.362,
        light_distance2: 0.525,
        time_speed: 0.1,
        n_colors: 5,
        size: 8,
        OCTAVES: 3,
      },
      loop: 160,
    },
  ],
  islands: [
    {
      name: "Water",
      shader: "planetUnder",
      params: {
        time_speed: 0.1,
        light_border_1: 0.4,
        light_border_2: 0.6,
        size: 5.228,
        OCTAVES: 3,
      },
      loop: 100,
    },
    {
      name: "Land",
      shader: "planetLandmass",
      params: {
        time_speed: 0.2,
        light_border_1: 0.32,
        light_border_2: 0.534,
        land_cutoff: 0.633,
        size: 4.292,
        OCTAVES: 6,
      },
      loop: 40,
    },
  ],
  "no-atmosphere": [
    {
      name: "Ground",
      shader: "noAtmosphere",
      params: {
        time_speed: 0.4,
        light_border_1: 0.615,
        light_border_2: 0.729,
        size: 8,
        OCTAVES: 4,
      },
      loop: 40,
    },
    {
      name: "Craters",
      shader: "craters",
      params: { time_speed: 0.001, light_border: 0.465, size: 5 },
      loop: 10000,
    },
  ],
  "gas-giant": [
    {
      name: "GasLayers",
      shader: "gasLayers",
      params: {
        cloud_cover: 0.61,
        time_speed: 0.05,
        stretch: 2.204,
        cloud_curve: 1.376,
        light_border_1: 0.52,
        light_border_2: 0.62,
        bands: 0.892,
        n_colors: 3,
        size: 10.107,
        OCTAVES: 3,
      },
      loop: 200,
    },
  ],
  "ice-world": [
    {
      name: "Land",
      shader: "planetUnder",
      params: {
        time_speed: 0.25,
        light_border_1: 0.48,
        light_border_2: 0.632,
        size: 8,
        OCTAVES: 2,
      },
      loop: 64,
    },
    {
      name: "Lakes",
      shader: "iceLakes",
      params: {
        time_speed: 0.2,
        light_border_1: 0.024,
        light_border_2: 0.047,
        lake_cutoff: 0.55,
        size: 10,
        OCTAVES: 3,
      },
      loop: 100,
    },
  ],
  "lava-world": [
    {
      name: "Land",
      shader: "noAtmosphere",
      params: {
        time_speed: 0.2,
        light_border_1: 0.4,
        light_border_2: 0.6,
        size: 10,
        OCTAVES: 3,
      },
      loop: 100,
    },
    {
      name: "Craters",
      shader: "craters",
      params: { time_speed: 0.2, light_border: 0.4, size: 3.5 },
      loop: 40,
    },
    {
      name: "LavaRivers",
      shader: "lavaRivers",
      params: {
        time_speed: 0.2,
        light_border_1: 0.019,
        light_border_2: 0.036,
        river_cutoff: 0.579,
        size: 10,
        OCTAVES: 4,
      },
      loop: 100,
    },
  ],
  asteroid: [
    {
      name: "Asteroid",
      shader: "asteroid",
      params: { time_speed: 0.4, size: 5.294, octaves: 2 },
      spin: 6.283185,
    },
  ],
  "black-hole": [
    {
      name: "BlackHole",
      shader: "blackHole",
      params: { radius: 0.247, light_width: 0.028 },
    },
    {
      name: "Disk",
      shader: "blackHoleRing",
      rect: [-100, -100, 200, 200],
      params: {
        light_origin: [0.607, 0.444],
        time_speed: 0.2,
        disk_width: 0.065,
        ring_perspective: 14,
        n_colors: 5,
        size: 6.598,
        OCTAVES: 3,
        rotation: 0.7,
      },
      loop: 31.415,
    },
  ],
  galaxy: [
    {
      name: "Galaxy",
      shader: "galaxy",
      params: {
        time_speed: 1,
        n_colors: 6,
        size: 7,
        OCTAVES: 1,
        tilt: 3,
        n_layers: 4,
        layer_height: 0.4,
        zoom: 1.375,
        swirl: -9,
      },
      loop: 6.283185,
    },
  ],
  star: [
    STAR_BLOBS,
    {
      name: "Star",
      shader: "star",
      params: {
        time_speed: 0.05,
        n_colors: 4,
        size: 4.463,
        OCTAVES: 4,
        TILES: 1,
      },
      loop: 20,
    },
    {
      name: "StarFlares",
      shader: "starFlares",
      rect: [-50, -50, 150, 150],
      params: {
        time_speed: 0.05,
        storm_width: 0.3,
        storm_dither_width: 0,
        scale: 1,
        circle_amount: 2,
        circle_scale: 1,
        size: 1.6,
        OCTAVES: 4,
      },
      loop: 80,
    },
  ],
  "artificial-star": [
    STAR_BLOBS,
    {
      name: "Hull",
      shader: "artificialStar",
      rect: [8, 8, 92, 92],
      params: {},
      loop: 1,
    },
  ],
};

// Clouds over any type that can have them. Cover is set from the seed.
export const CLOUD_LAYER: LayerDef = {
  name: "Clouds",
  shader: "clouds",
  params: {
    time_speed: 0.1,
    stretch: 2,
    cloud_curve: 1.3,
    light_border_1: 0.52,
    light_border_2: 0.62,
    size: 7.315,
    OCTAVES: 2,
  },
  loop: 70,
};

export const SPACE_PARAMS = {
  starStuff: { size: 10, OCTAVES: 8 },
  nebulae: { size: 5, OCTAVES: 3, cover: 0 },
};
