// Every colour the pixel art draws with, as hex. Colours run light to dark,
// as the shaders expect, and become the floats a shader takes only as they
// are drawn. A palette names the layers it recolours (see pixelArtData.ts).
import type { PaletteId, PlanetType, SpacePaletteId } from "./pixelArtSettings";

export type Rgb = [number, number, number];

export type RingName = keyof typeof RINGS;

export interface PlanetPalette {
  ring?: RingName;
  // The clouds' colours, where they differ from the type's in CLOUDS.
  cloud?: string[];
  layers: Record<string, string[] | Record<string, string[]>>;
}

type LayeredType = Exclude<PlanetType, "star" | "binary-star" | "nebula">;

// A sun's colours: the glow behind it, its face light to dark, and its
// flares.
export interface Sun {
  blob: string;
  star: [string, string, string, string];
  flare: [string, string];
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

export const PALETTES: {
  [T in LayeredType]: Record<PaletteId<T>, PlanetPalette>;
} = {
  "terran-wet": {
    earth: {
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
    autumn: {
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
    swamp: {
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
    steppe: {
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
    alien: {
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
    teal: {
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
  },
  "terran-dry": {
    rust: {
      ring: "tan",
      layers: { Land: ["#ff8933", "#e64539", "#ad2f45", "#52333f", "#3d2936"] },
    },
    dune: {
      ring: "gold",
      layers: { Land: ["#f2d08a", "#d9a05b", "#a8673e", "#5c3b35", "#3a2730"] },
    },
    ash: {
      ring: "dust",
      cloud: ["#e6e2dd", "#b3aca6", "#6b6470", "#3f3a47"],
      layers: { Land: ["#c9c2b8", "#9a8f86", "#6b5f5f", "#3f3640", "#2a2330"] },
    },
    copper: {
      ring: "teal",
      cloud: ["#e8f5ea", "#bfd9cc", "#5f7a80", "#33454f"],
      layers: { Land: ["#9fd19b", "#5fa37a", "#3f7366", "#2e4450", "#23303d"] },
    },
    frost: {
      ring: "ice",
      cloud: ["#f0f5ff", "#c8d4eb", "#6b7399", "#3a3f5e"],
      layers: { Land: ["#a9c4d9", "#7a93b8", "#56608f", "#363a5e", "#252640"] },
    },
    sulfur: {
      ring: "gold",
      layers: { Land: ["#f0e06a", "#c9b23f", "#8f7a33", "#4f4233", "#332b2a"] },
    },
    painted: {
      ring: "rose",
      layers: { Land: ["#ffc25c", "#f2607a", "#b04fa6", "#4f5fc2", "#28285e"] },
    },
  },
  islands: {
    tropical: {
      ring: "tan",
      layers: {
        Water: ["#92e8c0", "#4fa4b8", "#2c354d"],
        Land: ["#c8d45d", "#63ab3f", "#2f5753", "#283540"],
      },
    },
    coral: {
      ring: "rose",
      layers: {
        Water: ["#7fe0e0", "#3c9cbf", "#2a3f66"],
        Land: ["#f2c38a", "#d98a5b", "#8f4a4a", "#4a2f40"],
      },
    },
    volcanic: {
      ring: "dust",
      layers: {
        Water: ["#5f9fe0", "#3a5fb3", "#22306b"],
        Land: ["#8fb86b", "#4f7a4a", "#3a3f45", "#24242e"],
      },
    },
    dusk: {
      ring: "gold",
      layers: {
        Water: ["#c79be0", "#7a5fb8", "#3a2f66"],
        Land: ["#e8d48a", "#b8a04f", "#6b5f3f", "#3a3333"],
      },
    },
    arctic: {
      ring: "ice",
      layers: {
        Water: ["#a6d6e8", "#5c8fb3", "#2f4466"],
        Land: ["#f4f8ff", "#c2cde0", "#7f8bb3", "#454f73"],
      },
    },
    toxic: {
      ring: "violet",
      cloud: ["#f0f5d9", "#d4dbb0", "#6b7a5c", "#3a4433"],
      layers: {
        Water: ["#d4f07a", "#8fbf3f", "#3f5f2f"],
        Land: ["#8f6bb3", "#5f4a85", "#3d3060", "#221c33"],
      },
    },
  },
  "no-atmosphere": {
    "grey-moon": {
      ring: "ice",
      layers: {
        Ground: ["#a3a7c2", "#4c6885", "#3a3f5e"],
        Craters: ["#4c6885", "#3a3f5e"],
      },
    },
    dusty: {
      ring: "tan",
      layers: {
        Ground: ["#c9b8a3", "#8a7466", "#4f4245"],
        Craters: ["#8a7466", "#4f4245"],
      },
    },
    rust: {
      ring: "dust",
      layers: {
        Ground: ["#c9907a", "#8f5550", "#4f3340"],
        Craters: ["#8f5550", "#4f3340"],
      },
    },
    pale: {
      ring: "violet",
      layers: {
        Ground: ["#e6e8f0", "#9fa6c2", "#5f6685"],
        Craters: ["#9fa6c2", "#5f6685"],
      },
    },
    ochre: {
      ring: "gold",
      layers: {
        Ground: ["#d9c27a", "#9a7f4f", "#5a4a3d"],
        Craters: ["#9a7f4f", "#5a4a3d"],
      },
    },
    basalt: {
      ring: "rose",
      layers: {
        Ground: ["#7f7b8a", "#4f4b5c", "#2f2c38"],
        Craters: ["#4f4b5c", "#2f2c38"],
      },
    },
  },
  "gas-giant": {
    saturn: {
      ring: "gold",
      layers: {
        GasLayers: {
          colors: ["#eec39a", "#d9a066", "#8f563b"],
          dark_colors: ["#663931", "#45283c", "#222034"],
        },
      },
    },
    cream: {
      ring: "dust",
      layers: {
        GasLayers: {
          colors: ["#f5ecd9", "#c9a68a", "#7a5a4f"],
          dark_colors: ["#4f3d3d", "#352a33", "#1f1b26"],
        },
      },
    },
    neptune: {
      ring: "ice",
      layers: {
        GasLayers: {
          colors: ["#9fd4f2", "#5c9fd9", "#3a62a6"],
          dark_colors: ["#2c3f73", "#26305c", "#1c1f3d"],
        },
      },
    },
    mint: {
      ring: "teal",
      layers: {
        GasLayers: {
          colors: ["#c8f2e0", "#7fd1c2", "#4a9a9f"],
          dark_colors: ["#2f5f6b", "#263f52", "#1c2638"],
        },
      },
    },
    amethyst: {
      ring: "violet",
      layers: {
        GasLayers: {
          colors: ["#e0c2f2", "#b07ad9", "#7a4fa6"],
          dark_colors: ["#4f3373", "#33264f", "#1f1a33"],
        },
      },
    },
    crimson: {
      ring: "rose",
      layers: {
        GasLayers: {
          colors: ["#f2a68a", "#c2554a", "#7f2c3a"],
          dark_colors: ["#4f1f2c", "#351a29", "#1f141f"],
        },
      },
    },
  },
  "ice-world": {
    glacier: {
      ring: "ice",
      layers: {
        Land: ["#faffff", "#c7d4e1", "#928fb8"],
        Lakes: ["#4fa4b8", "#4c6885", "#3a3f5e"],
      },
    },
    "teal-ice": {
      ring: "teal",
      layers: {
        Land: ["#f0fffb", "#bfe8e0", "#7fb3b8"],
        Lakes: ["#3f8fa6", "#2f5f7a", "#263f5c"],
      },
    },
    "rose-frost": {
      ring: "rose",
      layers: {
        Land: ["#fff7fa", "#e8cdd6", "#b38fa6"],
        Lakes: ["#7a6bb3", "#4f4a85", "#33335e"],
      },
    },
    methane: {
      ring: "gold",
      layers: {
        Land: ["#fffbe8", "#e8ddb8", "#b3a37f"],
        Lakes: ["#d99a5b", "#a65f3f", "#6b3a3a"],
      },
    },
    algae: {
      ring: "dust",
      layers: {
        Land: ["#f0f5f0", "#c2d4cc", "#8aa69f"],
        Lakes: ["#4fa67a", "#2f6b5c", "#23404a"],
      },
    },
    "deep-blue": {
      ring: "violet",
      layers: {
        Land: ["#e0f0ff", "#9fc2e8", "#6b85c2"],
        Lakes: ["#3a4fa6", "#2c3473", "#1f2147"],
      },
    },
  },
  "lava-world": {
    molten: {
      ring: "dust",
      layers: {
        Land: ["#8f4d57", "#52333f", "#3d2936"],
        Craters: ["#52333f", "#3d2936"],
        LavaRivers: ["#ff8933", "#e64539", "#ad2f45"],
      },
    },
    basalt: {
      ring: "tan",
      layers: {
        Land: ["#4f4a57", "#34303d", "#221f29"],
        Craters: ["#34303d", "#221f29"],
        LavaRivers: ["#ffb347", "#f07a2f", "#c2452f"],
      },
    },
    sulfur: {
      ring: "gold",
      layers: {
        Land: ["#6b5f45", "#4a4033", "#332b26"],
        Craters: ["#4a4033", "#332b26"],
        LavaRivers: ["#fff06b", "#f0c03f", "#c28a2f"],
      },
    },
    "blue-fire": {
      ring: "ice",
      layers: {
        Land: ["#4a5573", "#2f3650", "#20243a"],
        Craters: ["#2f3650", "#20243a"],
        LavaRivers: ["#a6f5ff", "#4fc2f0", "#2f7ac2"],
      },
    },
    ash: {
      ring: "rose",
      layers: {
        Land: ["#a39d99", "#6b6466", "#45404a"],
        Craters: ["#6b6466", "#45404a"],
        LavaRivers: ["#ffb347", "#f0602f", "#b0302f"],
      },
    },
    venom: {
      ring: "teal",
      layers: {
        Land: ["#525a40", "#373d2c", "#25281f"],
        Craters: ["#373d2c", "#25281f"],
        LavaRivers: ["#dcff73", "#99e04f", "#55a63f"],
      },
    },
  },
  asteroid: {
    stone: { layers: { Asteroid: ["#a3a7c2", "#4c6885", "#3a3f5e"] } },
    clay: { layers: { Asteroid: ["#b39f8a", "#6b5a4f", "#3f3536"] } },
    rust: { layers: { Asteroid: ["#c28a6b", "#7f4a40", "#4a2c33"] } },
    iron: { layers: { Asteroid: ["#8a8599", "#545066", "#33303d"] } },
    ice: { layers: { Asteroid: ["#dff0ff", "#8fb3d9", "#4f6b99"] } },
    gold: { layers: { Asteroid: ["#e0c26b", "#9a7a3f", "#5a4630"] } },
  },
  "black-hole": {
    fire: {
      layers: {
        BlackHole: ["#272736", "#ffffeb", "#ed7b39"],
        Disk: ["#ffffeb", "#fff540", "#ffb84a", "#ed7b39", "#bd4035"],
      },
    },
    blue: {
      layers: {
        BlackHole: ["#272736", "#f0f8ff", "#5f8fe0"],
        Disk: ["#f0f8ff", "#bfe0ff", "#7fb0f0", "#4f6bd9", "#3a3fa6"],
      },
    },
    violet: {
      layers: {
        BlackHole: ["#272736", "#fff0ff", "#b05fe0"],
        Disk: ["#fff0ff", "#f0b8ff", "#d07ff0", "#9f4fd9", "#6b33a6"],
      },
    },
    red: {
      layers: {
        BlackHole: ["#272736", "#ffe8d9", "#d94a3a"],
        Disk: ["#ffe8d9", "#ffb08a", "#f0704a", "#c2403a", "#7f2433"],
      },
    },
    teal: {
      layers: {
        BlackHole: ["#272736", "#eafff7", "#3fc2a6"],
        Disk: ["#eafff7", "#a6f0d9", "#5fd1b8", "#2f9f99", "#23667a"],
      },
    },
    "white-gold": {
      layers: {
        BlackHole: ["#272736", "#ffffff", "#d9b84f"],
        Disk: ["#ffffff", "#fff4c2", "#f0d47f", "#c29f4f", "#8a6b3a"],
      },
    },
  },
  galaxy: {
    classic: {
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
    blue: {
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
    rose: {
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
    gold: {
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
    violet: {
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
    teal: {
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
  },
  "artificial-star": {
    "blue-white": {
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
    white: {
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
    "ice-blue": {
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
  },
};

// Cloud colours for each type that can have clouds.
export const CLOUDS: Partial<Record<PlanetType, string[]>> = {
  "terran-wet": ["#f5ffe8", "#dfe0e8", "#686f99", "#404973"],
  islands: ["#dfe0e8", "#a3a7c2", "#686f99", "#404973"],
  "ice-world": ["#e1f2ff", "#c0e3ff", "#5e70a5", "#404973"],
  "lava-world": ["#8c8080", "#6b5e63", "#453842", "#2b212b"],
  "terran-dry": ["#edd9b8", "#d1b594", "#8c6e61", "#5c4545"],
};

// Stars pick from named suns rather than hue shifts, so a blue star never
// turns yellow.
export const SUNS: Record<PaletteId<"star">, Sun> = {
  yellow: {
    blob: "#ffffe0",
    star: ["#ffffe0", "#ffd661", "#f28c29", "#9e380f"],
    flare: ["#ffd661", "#ffffe0"],
  },
  blue: {
    blob: "#ffffe4",
    star: ["#f5ffe8", "#77d6c1", "#1c92a7", "#033e5e"],
    flare: ["#77d6c1", "#ffffe4"],
  },
  red: {
    blob: "#ffdbb8",
    star: ["#ffe0b8", "#ff8c4d", "#cc3829", "#660f1a"],
    flare: ["#ff8c4d", "#ffe0b8"],
  },
  white: {
    blob: "#ffffff",
    star: ["#ffffff", "#dbe6ff", "#9eb3f2", "#4d5799"],
    flare: ["#dbe6ff", "#ffffff"],
  },
  orange: {
    blob: "#fff2cc",
    star: ["#fff2c7", "#ffb352", "#e66b1f", "#80290f"],
    flare: ["#ffb352", "#fff2c7"],
  },
  corrupted: {
    blob: "#ebffd9",
    star: ["#e6ffc7", "#99e659", "#804db3", "#381a5c"],
    flare: ["#99e659", "#e6ffc7"],
  },
};

// Two suns circling each other.
export const BINARY_PAIRS: Record<
  PaletteId<"binary-star">,
  [PaletteId<"star">, PaletteId<"star">]
> = {
  "yellow-and-red": ["yellow", "red"],
  "blue-and-white": ["blue", "white"],
  "orange-and-red": ["orange", "red"],
};

// Gradients for space, darkest first: the first is the background, and stars
// take the brightest.
export const SPACE_PALETTES: Record<SpacePaletteId, string[]> = {
  dusk: [
    "#01090f",
    "#08141e",
    "#0f2a3f",
    "#20394f",
    "#4e495f",
    "#816271",
    "#997577",
    "#c3a38a",
    "#f6d6bd",
  ],
  verdant: [
    "#000a03",
    "#040c06",
    "#112318",
    "#1e3a29",
    "#305d42",
    "#4d8061",
    "#89a257",
    "#bedc7f",
    "#eeffcc",
  ],
  ice: [
    "#111837",
    "#20284e",
    "#2c4a78",
    "#3875a1",
    "#8bcadd",
    "#738d9d",
    "#a7bcc9",
    "#d6e1e9",
    "#ffffff",
  ],
  ember: [
    "#171711",
    "#202215",
    "#3a2802",
    "#963c3c",
    "#ca5a2e",
    "#ff7831",
    "#f39949",
    "#ebc275",
    "#dfd785",
  ],
  orchid: [
    "#050219",
    "#120f28",
    "#2e1e5c",
    "#6d4299",
    "#8623ae",
    "#de39e9",
    "#f792e4",
    "#ffd2de",
    "#f7faea",
  ],
  autumn: [
    "#211921",
    "#543344",
    "#8b4049",
    "#ae6a47",
    "#caa05a",
    "#515262",
    "#63787d",
    "#8ea091",
    "#c9cca1",
  ],
  gold: [
    "#000000",
    "#000000",
    "#0a0a0a",
    "#191919",
    "#533e2d",
    "#a27035",
    "#b88b4a",
    "#ddca7d",
    "#fbf9ef",
  ],
  synthwave: [
    "#120826",
    "#2b0f54",
    "#ab1f65",
    "#ff4f69",
    "#ff8142",
    "#ffda45",
    "#3368dc",
    "#49e7ec",
    "#fff7f8",
  ],
  candy: [
    "#2e242a",
    "#73464c",
    "#ab5675",
    "#ee6a7c",
    "#ffa7a5",
    "#34acba",
    "#72dcbb",
    "#ffe07e",
    "#ffe7d6",
  ],
  amber: [
    "#08141e",
    "#202020",
    "#393939",
    "#725956",
    "#bb7f57",
    "#331c17",
    "#563226",
    "#ac6b26",
    "#f6cd26",
  ],
  sunset: [
    "#00172b",
    "#0d2b45",
    "#203c56",
    "#544e68",
    "#8d697a",
    "#d08159",
    "#ffaa5e",
    "#ffd4a3",
    "#ffecd6",
  ],
  nova: [
    "#000204",
    "#21191c",
    "#372365",
    "#404b77",
    "#5a85a4",
    "#941434",
    "#c82108",
    "#e35d08",
    "#d19f22",
  ],
  twilight: [
    "#06060a",
    "#11111f",
    "#1d1d33",
    "#272744",
    "#494d7e",
    "#8b6d9c",
    "#c69fa5",
    "#f2d3ab",
    "#fbf5ef",
  ],
};

export function hexToRgb(hex: string): Rgb {
  return [
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255,
  ];
}

// Colours as a shader's vec4 array.
export function hexToVec(list: string[]): number[] {
  return list.flatMap((hex) => [...hexToRgb(hex), 1]);
}

export function planetPalette<T extends LayeredType>(
  type: T,
  palette: PaletteId,
): PlanetPalette {
  const palettes: Record<string, PlanetPalette> = PALETTES[type];
  return palettes[palette] ?? Object.values(palettes)[0];
}

// Up to four colours that stand for a scheme, for its swatch.
export function swatchColors(type: PlanetType, palette: PaletteId): string[] {
  if (type === "star") return SUNS[palette as PaletteId<"star">].star;
  if (type === "binary-star") {
    return BINARY_PAIRS[palette as PaletteId<"binary-star">].flatMap((sun) => [
      SUNS[sun].star[0],
      SUNS[sun].star[2],
    ]);
  }
  if (type === "nebula") {
    const stops = SPACE_PALETTES[palette as SpacePaletteId];
    return [1, 3, 5, 7].map((i) => stops[i]);
  }
  const all = Object.values(planetPalette(type, palette).layers).flatMap((v) =>
    Array.isArray(v) ? v : v.colors,
  );
  return all.length <= 4
    ? all
    : [0, 1, 2, 3].map((i) => all[Math.round((i * (all.length - 1)) / 3)]);
}
