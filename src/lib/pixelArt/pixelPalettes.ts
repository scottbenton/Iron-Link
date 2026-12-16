// Hand-picked colour schemes. Each names the layers it recolours; a layer it
// leaves out keeps Deep-Fold's colours. Colours run light to dark, as the
// shaders expect. A saved palette is an index into its type's list, so new
// schemes go at the end and none is ever removed or reordered.
import type { PlanetType } from "./pixelArtSettings";
import { SPACE_PALETTES } from "./spacePalettes";

type Rgb = [number, number, number];

export type RingName = keyof typeof RINGS;

export interface PlanetPalette {
  name: string;
  ring?: RingName;
  cloud?: string[];
  layers: Record<string, string[] | Record<string, string[]>>;
}

export const RINGS = {
  tan: {
    colors: ["#eec39a", "#b37a50", "#8f563b"],
    dark: ["#553036", "#322337", "#222034"],
  },
  ice: {
    colors: ["#e8f0ff", "#a6b8d9", "#6b7aa6"],
    dark: ["#3a3f5e", "#2c2f4a", "#1f2033"],
  },
  dust: {
    colors: ["#ddd6cc", "#a69f99", "#736b6b"],
    dark: ["#45404a", "#322f3a", "#22202b"],
  },
  gold: {
    colors: ["#f2d98a", "#c9a04f", "#8f6b3a"],
    dark: ["#5a4030", "#3d2c2f", "#241c26"],
  },
  violet: {
    colors: ["#ddc8f5", "#a68fd9", "#6b5fa6"],
    dark: ["#3f3366", "#2c264a", "#1d1a30"],
  },
  teal: {
    colors: ["#cff5ea", "#7fc9b8", "#4a8a85"],
    dark: ["#2c4f57", "#23384a", "#1a2433"],
  },
  rose: {
    colors: ["#f5d0d6", "#d98f9f", "#a65f73"],
    dark: ["#5c3345", "#3d2638", "#241a29"],
  },
};

export const PALETTES: Record<
  Exclude<PlanetType, "star" | "binary-star" | "nebula">,
  PlanetPalette[]
> = {
  "terran-wet": [
    {
      name: "Earth",
      ring: "tan",
      layers: {
        Land: [
          "#63ab3f",
          "#3b7d4f",
          "#2f5753",
          "#283540",
          "#4fa4b8",
          "#404973",
        ],
      },
    },
    {
      name: "Autumn",
      ring: "dust",
      layers: {
        Land: [
          "#d9a441",
          "#b5652f",
          "#7a3f3a",
          "#3d2936",
          "#4fa4b8",
          "#404973",
        ],
      },
    },
    {
      name: "Swamp",
      ring: "gold",
      layers: {
        Land: [
          "#a6ad52",
          "#6f7f3d",
          "#47573b",
          "#2a3530",
          "#5f9f8f",
          "#2f5257",
        ],
      },
    },
    {
      name: "Steppe",
      ring: "tan",
      layers: {
        Land: [
          "#c8b45d",
          "#8f9440",
          "#5d6b3f",
          "#353f33",
          "#4f8fb8",
          "#36507a",
        ],
      },
    },
    {
      name: "Alien",
      ring: "teal",
      cloud: ["#f4eefc", "#d8cfe8", "#7a6b99", "#44395e"],
      layers: {
        Land: [
          "#b07ad9",
          "#7a4fa6",
          "#4f3a73",
          "#2c2647",
          "#5fd1b8",
          "#2e6b73",
        ],
      },
    },
    {
      name: "Teal",
      ring: "ice",
      layers: {
        Land: [
          "#5fc9a0",
          "#2f8f7f",
          "#24586a",
          "#1d3346",
          "#7ac0e8",
          "#3d5a99",
        ],
      },
    },
  ],
  "terran-dry": [
    {
      name: "Rust",
      ring: "tan",
      layers: { Land: ["#ff8933", "#e64539", "#ad2f45", "#52333f", "#3d2936"] },
    },
    {
      name: "Dune",
      ring: "gold",
      layers: { Land: ["#f2d08a", "#d9a05b", "#a8673e", "#5c3b35", "#3a2730"] },
    },
    {
      name: "Ash",
      ring: "dust",
      cloud: ["#e6e2dd", "#b3aca6", "#6b6470", "#3f3a47"],
      layers: { Land: ["#c9c2b8", "#9a8f86", "#6b5f5f", "#3f3640", "#2a2330"] },
    },
    {
      name: "Copper",
      ring: "teal",
      cloud: ["#e8f5ea", "#bfd9cc", "#5f7a80", "#33454f"],
      layers: { Land: ["#9fd19b", "#5fa37a", "#3f7366", "#2e4450", "#23303d"] },
    },
    {
      name: "Frost",
      ring: "ice",
      cloud: ["#f0f5ff", "#c8d4eb", "#6b7399", "#3a3f5e"],
      layers: { Land: ["#a9c4d9", "#7a93b8", "#56608f", "#363a5e", "#252640"] },
    },
    {
      name: "Sulfur",
      ring: "gold",
      layers: { Land: ["#f0e06a", "#c9b23f", "#8f7a33", "#4f4233", "#332b2a"] },
    },
    {
      name: "Painted",
      ring: "rose",
      layers: { Land: ["#ffc25c", "#f2607a", "#b04fa6", "#4f5fc2", "#28285e"] },
    },
  ],
  islands: [
    {
      name: "Tropical",
      ring: "tan",
      layers: {
        Water: ["#92e8c0", "#4fa4b8", "#2c354d"],
        Land: ["#c8d45d", "#63ab3f", "#2f5753", "#283540"],
      },
    },
    {
      name: "Coral",
      ring: "rose",
      layers: {
        Water: ["#7fe0e0", "#3c9cbf", "#2a3f66"],
        Land: ["#f2c38a", "#d98a5b", "#8f4a4a", "#4a2f40"],
      },
    },
    {
      name: "Volcanic",
      ring: "dust",
      layers: {
        Water: ["#5f9fe0", "#3a5fb3", "#22306b"],
        Land: ["#8fb86b", "#4f7a4a", "#3a3f45", "#24242e"],
      },
    },
    {
      name: "Dusk",
      ring: "gold",
      layers: {
        Water: ["#c79be0", "#7a5fb8", "#3a2f66"],
        Land: ["#e8d48a", "#b8a04f", "#6b5f3f", "#3a3333"],
      },
    },
    {
      name: "Arctic",
      ring: "ice",
      layers: {
        Water: ["#a6d6e8", "#5c8fb3", "#2f4466"],
        Land: ["#f4f8ff", "#c2cde0", "#7f8bb3", "#454f73"],
      },
    },
    {
      name: "Toxic",
      ring: "violet",
      cloud: ["#f0f5d9", "#d4dbb0", "#6b7a5c", "#3a4433"],
      layers: {
        Water: ["#d4f07a", "#8fbf3f", "#3f5f2f"],
        Land: ["#8f6bb3", "#5f4a85", "#3d3060", "#221c33"],
      },
    },
  ],
  "no-atmosphere": [
    {
      name: "Grey moon",
      ring: "ice",
      layers: {
        Ground: ["#a3a7c2", "#4c6885", "#3a3f5e"],
        Craters: ["#4c6885", "#3a3f5e"],
      },
    },
    {
      name: "Dusty",
      ring: "tan",
      layers: {
        Ground: ["#c9b8a3", "#8a7466", "#4f4245"],
        Craters: ["#8a7466", "#4f4245"],
      },
    },
    {
      name: "Rust",
      ring: "dust",
      layers: {
        Ground: ["#c9907a", "#8f5550", "#4f3340"],
        Craters: ["#8f5550", "#4f3340"],
      },
    },
    {
      name: "Pale",
      ring: "violet",
      layers: {
        Ground: ["#e6e8f0", "#9fa6c2", "#5f6685"],
        Craters: ["#9fa6c2", "#5f6685"],
      },
    },
    {
      name: "Ochre",
      ring: "gold",
      layers: {
        Ground: ["#d9c27a", "#9a7f4f", "#5a4a3d"],
        Craters: ["#9a7f4f", "#5a4a3d"],
      },
    },
    {
      name: "Basalt",
      ring: "rose",
      layers: {
        Ground: ["#7f7b8a", "#4f4b5c", "#2f2c38"],
        Craters: ["#4f4b5c", "#2f2c38"],
      },
    },
  ],
  "gas-giant": [
    {
      name: "Saturn",
      ring: "gold",
      layers: {
        GasLayers: {
          colors: ["#eec39a", "#d9a066", "#8f563b"],
          dark_colors: ["#663931", "#45283c", "#222034"],
        },
      },
    },
    {
      name: "Cream",
      ring: "dust",
      layers: {
        GasLayers: {
          colors: ["#f5ecd9", "#c9a68a", "#7a5a4f"],
          dark_colors: ["#4f3d3d", "#352a33", "#1f1b26"],
        },
      },
    },
    {
      name: "Neptune",
      ring: "ice",
      layers: {
        GasLayers: {
          colors: ["#9fd4f2", "#5c9fd9", "#3a62a6"],
          dark_colors: ["#2c3f73", "#26305c", "#1c1f3d"],
        },
      },
    },
    {
      name: "Mint",
      ring: "teal",
      layers: {
        GasLayers: {
          colors: ["#c8f2e0", "#7fd1c2", "#4a9a9f"],
          dark_colors: ["#2f5f6b", "#263f52", "#1c2638"],
        },
      },
    },
    {
      name: "Amethyst",
      ring: "violet",
      layers: {
        GasLayers: {
          colors: ["#e0c2f2", "#b07ad9", "#7a4fa6"],
          dark_colors: ["#4f3373", "#33264f", "#1f1a33"],
        },
      },
    },
    {
      name: "Crimson",
      ring: "rose",
      layers: {
        GasLayers: {
          colors: ["#f2a68a", "#c2554a", "#7f2c3a"],
          dark_colors: ["#4f1f2c", "#351a29", "#1f141f"],
        },
      },
    },
  ],
  "ice-world": [
    {
      name: "Glacier",
      ring: "ice",
      layers: {
        Land: ["#faffff", "#c7d4e1", "#928fb8"],
        Lakes: ["#4fa4b8", "#4c6885", "#3a3f5e"],
      },
    },
    {
      name: "Teal ice",
      ring: "teal",
      layers: {
        Land: ["#f0fffb", "#bfe8e0", "#7fb3b8"],
        Lakes: ["#3f8fa6", "#2f5f7a", "#263f5c"],
      },
    },
    {
      name: "Rose frost",
      ring: "rose",
      layers: {
        Land: ["#fff7fa", "#e8cdd6", "#b38fa6"],
        Lakes: ["#7a6bb3", "#4f4a85", "#33335e"],
      },
    },
    {
      name: "Methane",
      ring: "gold",
      layers: {
        Land: ["#fffbe8", "#e8ddb8", "#b3a37f"],
        Lakes: ["#d99a5b", "#a65f3f", "#6b3a3a"],
      },
    },
    {
      name: "Algae",
      ring: "dust",
      layers: {
        Land: ["#f0f5f0", "#c2d4cc", "#8aa69f"],
        Lakes: ["#4fa67a", "#2f6b5c", "#23404a"],
      },
    },
    {
      name: "Deep blue",
      ring: "violet",
      layers: {
        Land: ["#e0f0ff", "#9fc2e8", "#6b85c2"],
        Lakes: ["#3a4fa6", "#2c3473", "#1f2147"],
      },
    },
  ],
  "lava-world": [
    {
      name: "Molten",
      ring: "dust",
      layers: {
        Land: ["#8f4d57", "#52333f", "#3d2936"],
        Craters: ["#52333f", "#3d2936"],
        LavaRivers: ["#ff8933", "#e64539", "#ad2f45"],
      },
    },
    {
      name: "Basalt",
      ring: "tan",
      layers: {
        Land: ["#4f4a57", "#34303d", "#221f29"],
        Craters: ["#34303d", "#221f29"],
        LavaRivers: ["#ffb347", "#f07a2f", "#c2452f"],
      },
    },
    {
      name: "Sulfur",
      ring: "gold",
      layers: {
        Land: ["#6b5f45", "#4a4033", "#332b26"],
        Craters: ["#4a4033", "#332b26"],
        LavaRivers: ["#fff06b", "#f0c03f", "#c28a2f"],
      },
    },
    {
      name: "Blue fire",
      ring: "ice",
      layers: {
        Land: ["#4a5573", "#2f3650", "#20243a"],
        Craters: ["#2f3650", "#20243a"],
        LavaRivers: ["#a6f5ff", "#4fc2f0", "#2f7ac2"],
      },
    },
    {
      name: "Ash",
      ring: "rose",
      layers: {
        Land: ["#a39d99", "#6b6466", "#45404a"],
        Craters: ["#6b6466", "#45404a"],
        LavaRivers: ["#ffb347", "#f0602f", "#b0302f"],
      },
    },
    {
      name: "Venom",
      ring: "teal",
      layers: {
        Land: ["#525a40", "#373d2c", "#25281f"],
        Craters: ["#373d2c", "#25281f"],
        LavaRivers: ["#dcff73", "#99e04f", "#55a63f"],
      },
    },
  ],
  asteroid: [
    { name: "Stone", layers: { Asteroid: ["#a3a7c2", "#4c6885", "#3a3f5e"] } },
    { name: "Clay", layers: { Asteroid: ["#b39f8a", "#6b5a4f", "#3f3536"] } },
    { name: "Rust", layers: { Asteroid: ["#c28a6b", "#7f4a40", "#4a2c33"] } },
    { name: "Iron", layers: { Asteroid: ["#8a8599", "#545066", "#33303d"] } },
    { name: "Ice", layers: { Asteroid: ["#dff0ff", "#8fb3d9", "#4f6b99"] } },
    { name: "Gold", layers: { Asteroid: ["#e0c26b", "#9a7a3f", "#5a4630"] } },
  ],
  "black-hole": [
    {
      name: "Fire",
      layers: {
        BlackHole: ["#272736", "#ffffeb", "#ed7b39"],
        Disk: ["#ffffeb", "#fff540", "#ffb84a", "#ed7b39", "#bd4035"],
      },
    },
    {
      name: "Blue",
      layers: {
        BlackHole: ["#272736", "#f0f8ff", "#5f8fe0"],
        Disk: ["#f0f8ff", "#bfe0ff", "#7fb0f0", "#4f6bd9", "#3a3fa6"],
      },
    },
    {
      name: "Violet",
      layers: {
        BlackHole: ["#272736", "#fff0ff", "#b05fe0"],
        Disk: ["#fff0ff", "#f0b8ff", "#d07ff0", "#9f4fd9", "#6b33a6"],
      },
    },
    {
      name: "Red",
      layers: {
        BlackHole: ["#272736", "#ffe8d9", "#d94a3a"],
        Disk: ["#ffe8d9", "#ffb08a", "#f0704a", "#c2403a", "#7f2433"],
      },
    },
    {
      name: "Teal",
      layers: {
        BlackHole: ["#272736", "#eafff7", "#3fc2a6"],
        Disk: ["#eafff7", "#a6f0d9", "#5fd1b8", "#2f9f99", "#23667a"],
      },
    },
    {
      name: "White gold",
      layers: {
        BlackHole: ["#272736", "#ffffff", "#d9b84f"],
        Disk: ["#ffffff", "#fff4c2", "#f0d47f", "#c29f4f", "#8a6b3a"],
      },
    },
  ],
  galaxy: [
    {
      name: "Classic",
      layers: {
        Galaxy: [
          "#ffffeb",
          "#ffe98d",
          "#b5e066",
          "#65a566",
          "#395d64",
          "#32394d",
          "#322947",
        ],
      },
    },
    {
      name: "Blue",
      layers: {
        Galaxy: [
          "#ffffff",
          "#d9f0ff",
          "#9fc8f0",
          "#6b8fd9",
          "#4a5fa6",
          "#33397a",
          "#241f4f",
        ],
      },
    },
    {
      name: "Rose",
      layers: {
        Galaxy: [
          "#fff5f5",
          "#ffd0d9",
          "#f09fb8",
          "#c26b9a",
          "#8f4a85",
          "#5f3366",
          "#33224a",
        ],
      },
    },
    {
      name: "Gold",
      layers: {
        Galaxy: [
          "#fffbe8",
          "#ffe8a6",
          "#f0c26b",
          "#c28a4a",
          "#8f5a3f",
          "#5c3a3a",
          "#33232f",
        ],
      },
    },
    {
      name: "Violet",
      layers: {
        Galaxy: [
          "#fbf5ff",
          "#e0c8ff",
          "#b89ff0",
          "#8a6bd9",
          "#6047a6",
          "#3f2f73",
          "#261f47",
        ],
      },
    },
    {
      name: "Teal",
      layers: {
        Galaxy: [
          "#f5fffb",
          "#c8fff0",
          "#8af0d4",
          "#4fc2a6",
          "#2f8a85",
          "#24566b",
          "#1f3047",
        ],
      },
    },
  ],
  "artificial-star": [
    {
      name: "Blue white",
      layers: {
        Blobs: ["#bfe0ff"],
        Hull: [
          "#ffffff",
          "#9fd4ff",
          "#8c93ad",
          "#5e6480",
          "#3b3f57",
          "#202233",
        ],
      },
    },
    {
      name: "White",
      layers: {
        Blobs: ["#eef4ff"],
        Hull: [
          "#ffffff",
          "#e6eeff",
          "#8c93ad",
          "#5e6480",
          "#3b3f57",
          "#202233",
        ],
      },
    },
    {
      name: "Ice blue",
      layers: {
        Blobs: ["#8fd0ff"],
        Hull: [
          "#e8faff",
          "#5cc8ff",
          "#7f8fb0",
          "#506283",
          "#33405e",
          "#1c2338",
        ],
      },
    },
  ],
};

export interface Sun {
  name: string;
  blob: [number, number, number, number];
  star: [Rgb, Rgb, Rgb, Rgb];
  flare: [Rgb, Rgb];
}

// Stars pick from named suns rather than hue shifts, so a blue star never
// turns yellow.
export const SUNS: Sun[] = [
  {
    name: "Yellow",
    blob: [1, 1, 0.88, 1],
    star: [
      [1, 1, 0.88],
      [1, 0.84, 0.38],
      [0.95, 0.55, 0.16],
      [0.62, 0.22, 0.06],
    ],
    flare: [
      [1, 0.84, 0.38],
      [1, 1, 0.88],
    ],
  },
  {
    name: "Blue",
    blob: [1, 1, 0.894, 1],
    star: [
      [0.96, 1, 0.91],
      [0.467, 0.839, 0.757],
      [0.11, 0.573, 0.655],
      [0.012, 0.243, 0.369],
    ],
    flare: [
      [0.467, 0.839, 0.757],
      [1, 1, 0.894],
    ],
  },
  {
    name: "Red",
    blob: [1, 0.86, 0.72, 1],
    star: [
      [1, 0.88, 0.72],
      [1, 0.55, 0.3],
      [0.8, 0.22, 0.16],
      [0.4, 0.06, 0.1],
    ],
    flare: [
      [1, 0.55, 0.3],
      [1, 0.88, 0.72],
    ],
  },
  {
    name: "White",
    blob: [1, 1, 1, 1],
    star: [
      [1, 1, 1],
      [0.86, 0.9, 1],
      [0.62, 0.7, 0.95],
      [0.3, 0.34, 0.6],
    ],
    flare: [
      [0.86, 0.9, 1],
      [1, 1, 1],
    ],
  },
  {
    name: "Orange",
    blob: [1, 0.95, 0.8, 1],
    star: [
      [1, 0.95, 0.78],
      [1, 0.7, 0.32],
      [0.9, 0.42, 0.12],
      [0.5, 0.16, 0.06],
    ],
    flare: [
      [1, 0.7, 0.32],
      [1, 0.95, 0.78],
    ],
  },
  {
    name: "Corrupted",
    blob: [0.92, 1, 0.85, 1],
    star: [
      [0.9, 1, 0.78],
      [0.6, 0.9, 0.35],
      [0.5, 0.3, 0.7],
      [0.22, 0.1, 0.36],
    ],
    flare: [
      [0.6, 0.9, 0.35],
      [0.9, 1, 0.78],
    ],
  },
];

// Two suns circling each other, each one of SUNS by index.
export const BINARY_PAIRS: { name: string; suns: [number, number] }[] = [
  { name: "Yellow and red", suns: [0, 2] },
  { name: "Blue and white", suns: [1, 3] },
  { name: "Orange and red", suns: [4, 2] },
];

export function hexToVec(list: string[]): number[] {
  return list.flatMap((hex) => [
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255,
    1,
  ]);
}

export function paletteNames(type: PlanetType): string[] {
  if (type === "star") return SUNS.map((sun) => sun.name);
  if (type === "binary-star") return BINARY_PAIRS.map((pair) => pair.name);
  if (type === "nebula") {
    return SPACE_PALETTES.map((_, i) => `Space ${i + 1}`);
  }
  return PALETTES[type].map((palette) => palette.name);
}

// Up to four colours that stand for a scheme, for its swatch.
export function swatchColors(type: PlanetType, palette: number): string[] {
  const css = (c: number[]) =>
    `rgb(${c
      .slice(0, 3)
      .map((x) => Math.round(x * 255))
      .join(" ")})`;
  if (type === "star") return SUNS[palette].star.map(css);
  if (type === "binary-star") {
    return BINARY_PAIRS[palette].suns
      .flatMap((i) => [SUNS[i].star[0], SUNS[i].star[2]])
      .map(css);
  }
  if (type === "nebula") {
    const stops = SPACE_PALETTES[palette] ?? [];
    return [1, 3, 5, 7].filter((i) => stops[i]).map((i) => css(stops[i]));
  }
  const all = Object.values(PALETTES[type][palette].layers).flatMap((v) =>
    Array.isArray(v) ? v : v.colors,
  );
  return all.length <= 4
    ? all
    : [0, 1, 2, 3].map((i) => all[Math.round((i * (all.length - 1)) / 3)]);
}
