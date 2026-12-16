// Generated from Deep-Fold's PixelPlanets and PixelSpace scenes (see LICENSE).
// Layer rects are in units where the planet spans 0 to 100.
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

export interface LayerSource {
  name: string;
  shader: ShaderName;
  rect: [number, number, number, number];
  params: Record<string, number | boolean | number[]>;
}

export interface LayerBehaviour {
  seed: string[];
  random: { layer: string; param: string; min: number; max: number }[];
  rotation: Record<string, number>;
  light: string[];
  loop: { layer: string; param: string; k: number }[];
}

interface PixelArtData {
  planets: Record<string, LayerSource[]>;
  behaviour: Record<string, LayerBehaviour>;
  cloud: {
    shader: ShaderName;
    params: LayerSource["params"];
    k: number;
    colors: Record<string, number[]>;
  };
  space: { starStuff: Record<string, number>; nebulae: Record<string, number> };
  spacePalettes: [number, number, number][][];
}

export const PIXEL_ART_DATA = {
  planets: {
    "Terran Wet": [
      {
        name: "Land",
        shader: "landRivers",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          rotation: 0.2,
          light_origin: [0.39, 0.39],
          time_speed: 0.1,
          dither_size: 3.951,
          should_dither: true,
          light_border_1: 0.287,
          light_border_2: 0.476,
          river_cutoff: 0.368,
          colors: [
            0.388235, 0.670588, 0.247059, 1, 0.231373, 0.490196, 0.309804, 1,
            0.184314, 0.341176, 0.32549, 1, 0.156863, 0.207843, 0.25098, 1,
            0.309804, 0.643137, 0.721569, 1, 0.25098, 0.286275, 0.45098, 1,
          ],
          size: 4.6,
          OCTAVES: 6,
          seed: 8.98,
          time: 0,
        },
      },
    ],
    "Terran Dry": [
      {
        name: "Land",
        shader: "dryTerran",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          rotation: 0,
          light_origin: [0.4, 0.3],
          light_distance1: 0.362,
          light_distance2: 0.525,
          time_speed: 0.1,
          dither_size: 2,
          colors: [
            1, 0.537255, 0.2, 1, 0.901961, 0.270588, 0.223529, 1, 0.678431,
            0.184314, 0.270588, 1, 0.321569, 0.2, 0.247059, 1, 0.239216,
            0.160784, 0.211765, 1,
          ],
          n_colors: 5,
          size: 8,
          OCTAVES: 3,
          seed: 1.175,
          time: 0,
          should_dither: true,
        },
      },
    ],
    Islands: [
      {
        name: "Water",
        shader: "planetUnder",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          rotation: 0,
          light_origin: [0.39, 0.39],
          time_speed: 0.1,
          dither_size: 2,
          light_border_1: 0.4,
          light_border_2: 0.6,
          colors: [
            0.572549, 0.909804, 0.752941, 1, 0.309804, 0.643137, 0.721569, 1,
            0.172549, 0.207843, 0.301961, 1,
          ],
          size: 5.228,
          OCTAVES: 3,
          seed: 10,
          time: 0,
          should_dither: true,
        },
      },
      {
        name: "Land",
        shader: "planetLandmass",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          rotation: 0.2,
          light_origin: [0.39, 0.39],
          time_speed: 0.2,
          dither_size: 2,
          light_border_1: 0.32,
          light_border_2: 0.534,
          land_cutoff: 0.633,
          colors: [
            0.784314, 0.831373, 0.364706, 1, 0.388235, 0.670588, 0.247059, 1,
            0.184314, 0.341176, 0.32549, 1, 0.156863, 0.207843, 0.25098, 1,
          ],
          size: 4.292,
          OCTAVES: 6,
          seed: 7.947,
          time: 0,
        },
      },
    ],
    "No Atmosphere": [
      {
        name: "Ground",
        shader: "noAtmosphere",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          rotation: 0,
          light_origin: [0.25, 0.25],
          time_speed: 0.4,
          dither_size: 2,
          light_border_1: 0.615,
          light_border_2: 0.729,
          colors: [
            0.639216, 0.654902, 0.760784, 1, 0.298039, 0.407843, 0.521569, 1,
            0.227451, 0.247059, 0.368627, 1,
          ],
          size: 8,
          OCTAVES: 4,
          seed: 1.012,
          time: 0,
          should_dither: true,
        },
      },
      {
        name: "Craters",
        shader: "craters",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 87.419,
          rotation: 0,
          light_origin: [0.25, 0.25],
          time_speed: 0.001,
          light_border: 0.465,
          colors: [
            0.298039, 0.407843, 0.521569, 1, 0.227451, 0.247059, 0.368627, 1,
          ],
          size: 5,
          seed: 4.517,
          time: 0,
        },
      },
    ],
    "Gas Giant": [
      {
        name: "GasLayers",
        shader: "gasLayers",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          rotation: 0,
          cloud_cover: 0.61,
          light_origin: [-0.1, 0.3],
          time_speed: 0.05,
          stretch: 2.204,
          cloud_curve: 1.376,
          light_border_1: 0.52,
          light_border_2: 0.62,
          bands: 0.892,
          should_dither: true,
          n_colors: 3,
          colors: [
            0.933333, 0.764706, 0.603922, 1, 0.85098, 0.627451, 0.4, 1,
            0.560784, 0.337255, 0.231373, 1,
          ],
          dark_colors: [
            0.4, 0.223529, 0.192157, 1, 0.270588, 0.156863, 0.235294, 1,
            0.133333, 0.12549, 0.203922, 1,
          ],
          size: 10.107,
          OCTAVES: 3,
          seed: 6.314,
          time: 0,
        },
      },
    ],
    "Ice World": [
      {
        name: "Land",
        shader: "planetUnder",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          rotation: 0,
          light_origin: [0.3, 0.3],
          time_speed: 0.25,
          dither_size: 2,
          light_border_1: 0.48,
          light_border_2: 0.632,
          colors: [
            0.980392, 1, 1, 1, 0.780392, 0.831373, 0.882353, 1, 0.572549,
            0.560784, 0.721569, 1,
          ],
          size: 8,
          OCTAVES: 2,
          seed: 1.036,
          time: 0,
          should_dither: true,
        },
      },
      {
        name: "Lakes",
        shader: "iceLakes",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          rotation: 0,
          light_origin: [0.3, 0.3],
          time_speed: 0.2,
          light_border_1: 0.024,
          light_border_2: 0.047,
          lake_cutoff: 0.55,
          colors: [
            0.309804, 0.643137, 0.721569, 1, 0.298039, 0.407843, 0.521569, 1,
            0.227451, 0.247059, 0.368627, 1,
          ],
          size: 10,
          OCTAVES: 3,
          seed: 1.14,
          time: 0,
        },
      },
    ],
    "Lava World": [
      {
        name: "Land",
        shader: "noAtmosphere",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          rotation: 0,
          light_origin: [0.3, 0.3],
          time_speed: 0.2,
          dither_size: 2,
          light_border_1: 0.4,
          light_border_2: 0.6,
          colors: [
            0.560784, 0.301961, 0.341176, 1, 0.321569, 0.2, 0.247059, 1,
            0.239216, 0.160784, 0.211765, 1,
          ],
          size: 10,
          OCTAVES: 3,
          seed: 1.551,
          time: 0,
          should_dither: true,
        },
      },
      {
        name: "Craters",
        shader: "craters",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          rotation: 0,
          light_origin: [0.3, 0.3],
          time_speed: 0.2,
          light_border: 0.4,
          colors: [0.321569, 0.2, 0.247059, 1, 0.239216, 0.160784, 0.211765, 1],
          size: 3.5,
          seed: 1.561,
          time: 0,
        },
      },
      {
        name: "LavaRivers",
        shader: "lavaRivers",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          rotation: 0,
          light_origin: [0.3, 0.3],
          time_speed: 0.2,
          light_border_1: 0.019,
          light_border_2: 0.036,
          river_cutoff: 0.579,
          colors: [
            1, 0.537255, 0.2, 1, 0.901961, 0.270588, 0.223529, 1, 0.678431,
            0.184314, 0.270588, 1,
          ],
          size: 10,
          OCTAVES: 4,
          seed: 2.527,
          time: 0,
        },
      },
    ],
    Asteroid: [
      {
        name: "Asteroid",
        shader: "asteroid",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          rotation: 0,
          light_origin: [0, 0],
          time_speed: 0.4,
          colors: [
            0.639216, 0.654902, 0.760784, 1, 0.298039, 0.407843, 0.521569, 1,
            0.227451, 0.247059, 0.368627, 1,
          ],
          size: 5.294,
          octaves: 2,
          seed: 1.567,
          should_dither: true,
        },
      },
    ],
    "Black Hole": [
      {
        name: "BlackHole",
        shader: "blackHole",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          colors: [
            0.152941, 0.152941, 0.211765, 1, 1, 1, 0.921569, 1, 0.929412,
            0.482353, 0.223529, 1,
          ],
          radius: 0.247,
          light_width: 0.028,
        },
      },
      {
        name: "Disk",
        shader: "blackHoleRing",
        rect: [-100, -100, 200, 200],
        params: {
          pixels: 300,
          rotation: 0.766,
          light_origin: [0.607, 0.444],
          time_speed: 0.2,
          disk_width: 0.065,
          ring_perspective: 14,
          should_dither: true,
          colors: [
            1, 1, 0.921569, 1, 1, 0.960784, 0.25098, 1, 1, 0.721569, 0.290196,
            1, 0.929412, 0.482353, 0.223529, 1, 0.741176, 0.25098, 0.207843, 1,
          ],
          n_colors: 5,
          size: 6.598,
          OCTAVES: 3,
          seed: 8.175,
          time: 0,
        },
      },
    ],
    Galaxy: [
      {
        name: "Galaxy",
        shader: "galaxy",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 200,
          rotation: 0.674,
          time_speed: 1,
          dither_size: 2,
          should_dither: true,
          colors: [
            1, 1, 0.921569, 1, 1, 0.913725, 0.552941, 1, 0.709804, 0.878431,
            0.4, 1, 0.396078, 0.647059, 0.4, 1, 0.223529, 0.364706, 0.392157, 1,
            0.196078, 0.223529, 0.301961, 1, 0.196078, 0.160784, 0.278431, 1,
          ],
          n_colors: 6,
          size: 7,
          OCTAVES: 1,
          seed: 5.881,
          time: 0,
          tilt: 3,
          n_layers: 4,
          layer_height: 0.4,
          zoom: 1.375,
          swirl: -9,
        },
      },
    ],
    Star: [
      {
        name: "Blobs",
        shader: "starBlobs",
        rect: [-50, -50, 150, 150],
        params: {
          pixels: 200,
          colors: [1, 1, 0.894118, 1],
          time_speed: 0.05,
          time: 0,
          rotation: 0,
          seed: 3.078,
          circle_amount: 2,
          circle_size: 1,
          size: 4.93,
          OCTAVES: 4,
        },
      },
      {
        name: "Star",
        shader: "star",
        rect: [0, 0, 100, 100],
        params: {
          pixels: 100,
          time_speed: 0.05,
          time: 51.877,
          rotation: 0,
          colors: [
            0.960784, 1, 0.909804, 1, 0.466667, 0.839216, 0.756863, 1, 0.109804,
            0.572549, 0.654902, 1, 0.011765, 0.243137, 0.368627, 1,
          ],
          n_colors: 4,
          should_dither: true,
          seed: 4.837,
          size: 4.463,
          OCTAVES: 4,
          TILES: 1,
        },
      },
      {
        name: "StarFlares",
        shader: "starFlares",
        rect: [-50, -50, 150, 150],
        params: {
          pixels: 200,
          colors: [0.466667, 0.839216, 0.756863, 1, 1, 1, 0.894118, 1],
          time_speed: 0.05,
          rotation: 0,
          should_dither: true,
          storm_width: 0.3,
          storm_dither_width: 0,
          scale: 1,
          seed: 3.078,
          circle_amount: 2,
          circle_scale: 1,
          size: 1.6,
          OCTAVES: 4,
        },
      },
    ],
  },
  behaviour: {
    "Terran Wet": {
      seed: ["Land"],
      random: [],
      rotation: { Land: 0 },
      light: ["Land"],
      loop: [{ layer: "Land", param: "time", k: 100 }],
    },
    "Terran Dry": {
      seed: ["Land"],
      random: [],
      rotation: { Land: 0 },
      light: ["Land"],
      loop: [{ layer: "Land", param: "time", k: 160 }],
    },
    Islands: {
      seed: ["Water", "Land"],
      random: [],
      rotation: { Water: 0, Land: 0 },
      light: ["Water", "Land"],
      loop: [
        { layer: "Water", param: "time", k: 100 },
        { layer: "Land", param: "time", k: 40 },
      ],
    },
    "No Atmosphere": {
      seed: ["Ground", "Craters"],
      random: [],
      rotation: { Ground: 0, Craters: 0 },
      light: ["Ground", "Craters"],
      loop: [
        { layer: "Ground", param: "time", k: 40 },
        { layer: "Craters", param: "time", k: 10000 },
      ],
    },
    "Gas Giant": {
      seed: ["GasLayers"],
      random: [],
      rotation: { GasLayers: 0 },
      light: ["GasLayers"],
      loop: [{ layer: "GasLayers", param: "time", k: 200 }],
    },
    "Ice World": {
      seed: ["Land", "Lakes"],
      random: [],
      rotation: { Land: 0, Lakes: 0 },
      light: ["Land", "Lakes"],
      loop: [
        { layer: "Land", param: "time", k: 64 },
        { layer: "Lakes", param: "time", k: 100 },
      ],
    },
    "Lava World": {
      seed: ["Land", "Craters", "LavaRivers"],
      random: [],
      rotation: { Land: 0, Craters: 0, LavaRivers: 0 },
      light: ["Land", "Craters", "LavaRivers"],
      loop: [
        { layer: "Land", param: "time", k: 100 },
        { layer: "Craters", param: "time", k: 40 },
        { layer: "LavaRivers", param: "time", k: 100 },
      ],
    },
    Asteroid: {
      seed: ["Asteroid"],
      random: [],
      rotation: { Asteroid: 0 },
      light: ["Asteroid"],
      loop: [{ layer: "Asteroid", param: "rotation", k: 6.283185 }],
    },
    "Black Hole": {
      seed: ["Disk"],
      random: [],
      rotation: { Disk: 0.7 },
      light: [],
      loop: [{ layer: "Disk", param: "time", k: 31.415 }],
    },
    Galaxy: {
      seed: ["Galaxy"],
      random: [],
      rotation: { Galaxy: 0 },
      light: [],
      loop: [{ layer: "Galaxy", param: "time", k: 6.283185 }],
    },
    Star: {
      seed: ["Blobs", "Star", "StarFlares"],
      random: [],
      rotation: { Blobs: 0, Star: 0, StarFlares: 0 },
      light: [],
      loop: [
        { layer: "Blobs", param: "time", k: 200 },
        { layer: "Star", param: "time", k: 20 },
        { layer: "StarFlares", param: "time", k: 80 },
      ],
    },
  },
  cloud: {
    shader: "clouds",
    params: {
      pixels: 100,
      rotation: 0,
      cloud_cover: 0.47,
      light_origin: [0.39, 0.39],
      time_speed: 0.1,
      stretch: 2,
      cloud_curve: 1.3,
      light_border_1: 0.52,
      light_border_2: 0.62,
      colors: [
        0.960784, 1, 0.909804, 1, 0.87451, 0.878431, 0.909804, 1, 0.407843,
        0.435294, 0.6, 1, 0.25098, 0.286275, 0.45098, 1,
      ],
      size: 7.315,
      OCTAVES: 2,
      seed: 5.939,
      time: 0,
    },
    k: 70,
    colors: {
      "Terran Wet": [
        0.960784, 1, 0.909804, 1, 0.87451, 0.878431, 0.909804, 1, 0.407843,
        0.435294, 0.6, 1, 0.25098, 0.286275, 0.45098, 1,
      ],
      Islands: [
        0.87451, 0.878431, 0.909804, 1, 0.639216, 0.654902, 0.760784, 1,
        0.407843, 0.435294, 0.6, 1, 0.25098, 0.286275, 0.45098, 1,
      ],
      "Ice World": [
        0.882353, 0.94902, 1, 1, 0.752941, 0.890196, 1, 1, 0.368627, 0.439216,
        0.647059, 1, 0.25098, 0.286275, 0.45098, 1,
      ],
      "Lava World": [
        0.55, 0.5, 0.5, 1, 0.42, 0.37, 0.39, 1, 0.27, 0.22, 0.26, 1, 0.17, 0.13,
        0.17, 1,
      ],
      "Terran Dry": [
        0.93, 0.85, 0.72, 1, 0.82, 0.71, 0.58, 1, 0.55, 0.43, 0.38, 1, 0.36,
        0.27, 0.27, 1,
      ],
    },
  },
  space: {
    starStuff: { size: 10, OCTAVES: 8 },
    nebulae: { size: 5, OCTAVES: 3, cover: 0 },
  },
  spacePalettes: [
    [
      [0.003922, 0.035294, 0.058824],
      [0.031373, 0.078431, 0.117647],
      [0.058824, 0.164706, 0.247059],
      [0.12549, 0.223529, 0.309804],
      [0.305882, 0.286275, 0.372549],
      [0.505882, 0.384314, 0.443137],
      [0.6, 0.458824, 0.466667],
      [0.764706, 0.639216, 0.541176],
      [0.964706, 0.839216, 0.741176],
    ],
    [
      [0, 0.039216, 0.011765],
      [0.015686, 0.047059, 0.023529],
      [0.066667, 0.137255, 0.094118],
      [0.117647, 0.227451, 0.160784],
      [0.188235, 0.364706, 0.258824],
      [0.301961, 0.501961, 0.380392],
      [0.537255, 0.635294, 0.341176],
      [0.745098, 0.862745, 0.498039],
      [0.933333, 1, 0.8],
    ],
    [
      [0.066667, 0.094118, 0.215686],
      [0.12549, 0.156863, 0.305882],
      [0.172549, 0.290196, 0.470588],
      [0.219608, 0.458824, 0.631373],
      [0.545098, 0.792157, 0.866667],
      [0.45098, 0.552941, 0.615686],
      [0.654902, 0.737255, 0.788235],
      [0.839216, 0.882353, 0.913725],
      [1, 1, 1],
    ],
    [
      [0.090196, 0.090196, 0.066667],
      [0.12549, 0.133333, 0.082353],
      [0.227451, 0.156863, 0.007843],
      [0.588235, 0.235294, 0.235294],
      [0.792157, 0.352941, 0.180392],
      [1, 0.470588, 0.192157],
      [0.952941, 0.6, 0.286275],
      [0.921569, 0.760784, 0.458824],
      [0.87451, 0.843137, 0.521569],
    ],
    [
      [0.019608, 0.007843, 0.098039],
      [0.070588, 0.058824, 0.156863],
      [0.180392, 0.117647, 0.360784],
      [0.427451, 0.258824, 0.6],
      [0.52549, 0.137255, 0.682353],
      [0.870588, 0.223529, 0.913725],
      [0.968627, 0.572549, 0.894118],
      [1, 0.823529, 0.870588],
      [0.968627, 0.980392, 0.917647],
    ],
    [
      [0.129412, 0.098039, 0.129412],
      [0.329412, 0.2, 0.266667],
      [0.545098, 0.25098, 0.286275],
      [0.682353, 0.415686, 0.278431],
      [0.792157, 0.627451, 0.352941],
      [0.317647, 0.321569, 0.384314],
      [0.388235, 0.470588, 0.490196],
      [0.556863, 0.627451, 0.568627],
      [0.788235, 0.8, 0.631373],
    ],
    [
      [0, 0, 0],
      [0, 0, 0],
      [0.039216, 0.039216, 0.039216],
      [0.098039, 0.098039, 0.098039],
      [0.32549, 0.243137, 0.176471],
      [0.635294, 0.439216, 0.207843],
      [0.721569, 0.545098, 0.290196],
      [0.866667, 0.792157, 0.490196],
      [0.984314, 0.976471, 0.937255],
    ],
    [
      [0.070588, 0.031373, 0.14902],
      [0.168627, 0.058824, 0.329412],
      [0.670588, 0.121569, 0.396078],
      [1, 0.309804, 0.411765],
      [1, 0.505882, 0.258824],
      [1, 0.854902, 0.270588],
      [0.2, 0.407843, 0.862745],
      [0.286275, 0.905882, 0.92549],
      [1, 0.968627, 0.972549],
    ],
    [
      [0.180392, 0.141176, 0.164706],
      [0.45098, 0.27451, 0.298039],
      [0.670588, 0.337255, 0.458824],
      [0.933333, 0.415686, 0.486275],
      [1, 0.654902, 0.647059],
      [0.203922, 0.67451, 0.729412],
      [0.447059, 0.862745, 0.733333],
      [1, 0.878431, 0.494118],
      [1, 0.905882, 0.839216],
    ],
    [
      [0.031373, 0.078431, 0.117647],
      [0.12549, 0.12549, 0.12549],
      [0.223529, 0.223529, 0.223529],
      [0.447059, 0.34902, 0.337255],
      [0.733333, 0.498039, 0.341176],
      [0.2, 0.109804, 0.090196],
      [0.337255, 0.196078, 0.14902],
      [0.67451, 0.419608, 0.14902],
      [0.964706, 0.803922, 0.14902],
    ],
    [
      [0, 0.090196, 0.168627],
      [0.05098, 0.168627, 0.270588],
      [0.12549, 0.235294, 0.337255],
      [0.329412, 0.305882, 0.407843],
      [0.552941, 0.411765, 0.478431],
      [0.815686, 0.505882, 0.34902],
      [1, 0.666667, 0.368627],
      [1, 0.831373, 0.639216],
      [1, 0.92549, 0.839216],
    ],
    [
      [0, 0.007843, 0.015686],
      [0.129412, 0.098039, 0.109804],
      [0.215686, 0.137255, 0.396078],
      [0.25098, 0.294118, 0.466667],
      [0.352941, 0.521569, 0.643137],
      [0.580392, 0.078431, 0.203922],
      [0.784314, 0.129412, 0.031373],
      [0.890196, 0.364706, 0.031373],
      [0.819608, 0.623529, 0.133333],
    ],
    [
      [0.0228, 0.0228, 0.04],
      [0.066667, 0.066667, 0.121569],
      [0.113725, 0.113725, 0.2],
      [0.152941, 0.152941, 0.266667],
      [0.286275, 0.301961, 0.494118],
      [0.545098, 0.427451, 0.611765],
      [0.776471, 0.623529, 0.647059],
      [0.94902, 0.827451, 0.670588],
      [0.984314, 0.960784, 0.937255],
    ],
  ],
} as PixelArtData;
