// Every colour the pixel art draws with, as hex. Colours run light to dark,
// as the shaders expect, and become the floats a shader takes only as they
// are drawn. A palette names the layers it recolours (see pixelArtData.ts).
// Each colour takes the hue of the nearest Tailwind colour family at its
// lightness (near-greys take zinc's), so planets sit with the design system's
// colours while keeping their own light-to-dark ramps.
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
    colors: ["#edc399", "#b47a51", "#8f5639"],
    dark: ["#553035", "#342235", "#232034"],
  },
  ice: {
    colors: ["#eeeefe", "#a1bad8", "#7178a5"],
    dark: ["#3b3f5e", "#2d2f4a", "#1f2033"],
  },
  dust: {
    colors: ["#d6d6e1", "#9f9fa8", "#6c6c73"],
    dark: ["#41414c", "#30303b", "#21202b"],
  },
  gold: {
    colors: ["#f2d98a", "#cb9f50", "#92693d"],
    dark: ["#59412f", "#3d2c30", "#1e1e2a"],
  },
  violet: {
    colors: ["#ddc8f5", "#a191db", "#6e5ea5"],
    dark: ["#403366", "#2d264a", "#1e1a30"],
  },
  teal: {
    colors: ["#cef5ec", "#7dc9bc", "#4b8a82"],
    dark: ["#2f4e5b", "#22384a", "#1d2333"],
  },
  rose: {
    colors: ["#f5d0d4", "#da8f97", "#a65f74"],
    dark: ["#5e333f", "#3b273b", "#211b2b"],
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
          "#70a931",
          "#3d7d4d",
          "#2f5753",
          "#283540",
          "#50a3ba",
          "#434873",
        ],
      },
    },
    autumn: {
      ring: "dust",
      layers: {
        Land: [
          "#d7a540",
          "#b5652f",
          "#7a3f39",
          "#3a2a3a",
          "#50a3ba",
          "#434873",
        ],
      },
    },
    swamp: {
      ring: "gold",
      layers: {
        Land: [
          "#8bb466",
          "#638247",
          "#48573a",
          "#31313b",
          "#5c9f95",
          "#305350",
        ],
      },
    },
    steppe: {
      ring: "tan",
      layers: {
        Land: [
          "#d5ae5c",
          "#759b54",
          "#576d44",
          "#3a3a48",
          "#518fb9",
          "#3b4e7a",
        ],
      },
    },
    alien: {
      ring: "teal",
      cloud: ["#f0effe", "#dacee7", "#7c6a98", "#423a5f"],
      layers: {
        Land: [
          "#aa7cdd",
          "#7750a8",
          "#533870",
          "#2c2647",
          "#5ad1bf",
          "#34697b",
        ],
      },
    },
    teal: {
      ring: "ice",
      layers: {
        Land: [
          "#63c99d",
          "#2a8f84",
          "#25586b",
          "#1c3346",
          "#77c1e6",
          "#3e5a99",
        ],
      },
    },
  },
  "terran-dry": {
    rust: {
      ring: "tan",
      layers: { Land: ["#fd8b28", "#e64441", "#ad2f43", "#53333b", "#3a2a3a"] },
    },
    dune: {
      ring: "gold",
      layers: { Land: ["#edd38a", "#db9f5d", "#a8673f", "#5c3b37", "#3b272c"] },
    },
    ash: {
      ring: "dust",
      cloud: ["#e2e2e8", "#acacb5", "#666673", "#3b3b49"],
      layers: { Land: ["#c2c2cd", "#90909d", "#61616b", "#383844", "#292331"] },
    },
    copper: {
      ring: "teal",
      cloud: ["#efeffe", "#bfd9cc", "#607983", "#32454e"],
      layers: { Land: ["#94d3a5", "#57a481", "#44735f", "#2d444f", "#22313c"] },
    },
    frost: {
      ring: "ice",
      cloud: ["#f5f3fe", "#c4d5ea", "#6c7399", "#3b3f5e"],
      layers: { Land: ["#adc2db", "#7a93b8", "#585f8f", "#363a5e", "#252640"] },
    },
    sulfur: {
      ring: "gold",
      layers: { Land: ["#f7dd68", "#dba93e", "#a07139", "#514135", "#2c2c33"] },
    },
    painted: {
      ring: "rose",
      layers: { Land: ["#f4c859", "#f36075", "#a853b2", "#565dc1", "#28285e"] },
    },
  },
  islands: {
    tropical: {
      ring: "tan",
      layers: {
        Water: ["#90e8c2", "#50a3ba", "#2b354d"],
        Land: ["#addc72", "#70a931", "#2f5753", "#283540"],
      },
    },
    coral: {
      ring: "rose",
      layers: {
        Water: ["#7fdeec", "#349eba", "#2d3e66"],
        Land: ["#f5c18c", "#da895f", "#8f4a4f", "#463046"],
      },
    },
    volcanic: {
      ring: "dust",
      layers: {
        Water: ["#689de2", "#3a5fb3", "#1e316b"],
        Land: ["#90b86a", "#457b52", "#3e3e45", "#24242e"],
      },
    },
    dusk: {
      ring: "gold",
      layers: {
        Water: ["#c09de6", "#7760ba", "#3c2e65"],
        Land: ["#e9d48a", "#c59950", "#755a43", "#34343a"],
      },
    },
    arctic: {
      ring: "ice",
      layers: {
        Water: ["#a9d5eb", "#5c8fb3", "#334366"],
        Land: ["#fcf5fb", "#bfcedf", "#838ab3", "#484e73"],
      },
    },
    toxic: {
      ring: "violet",
      cloud: ["#edf6db", "#cbdeb5", "#6a7a5d", "#3a4433"],
      layers: {
        Water: ["#c9f382", "#87c147", "#445e2b"],
        Land: ["#8c6cb5", "#624983", "#3c3060", "#211c34"],
      },
    },
  },
  "no-atmosphere": {
    "grey-moon": {
      ring: "ice",
      layers: {
        Ground: ["#a2a7c2", "#486984", "#3b3f5e"],
        Craters: ["#486984", "#3b3f5e"],
      },
    },
    dusty: {
      ring: "tan",
      layers: {
        Ground: ["#c8b8a3", "#8b7467", "#454550"],
        Craters: ["#8b7467", "#454550"],
      },
    },
    rust: {
      ring: "dust",
      layers: {
        Ground: ["#c89176", "#8f554e", "#51333a"],
        Craters: ["#8f554e", "#51333a"],
      },
    },
    pale: {
      ring: "violet",
      layers: {
        Ground: ["#e7e7f0", "#a0a6c2", "#606685"],
        Craters: ["#a0a6c2", "#606685"],
      },
    },
    ochre: {
      ring: "gold",
      layers: {
        Ground: ["#ddc07a", "#a07c51", "#5a4a3e"],
        Craters: ["#a07c51", "#5a4a3e"],
      },
    },
    basalt: {
      ring: "rose",
      layers: {
        Ground: ["#7c7c8b", "#4e4b5c", "#2d2d39"],
        Craters: ["#4e4b5c", "#2d2d39"],
      },
    },
  },
  "gas-giant": {
    saturn: {
      ring: "gold",
      layers: {
        GasLayers: {
          colors: ["#edc399", "#d8a165", "#8f5639"],
          dark_colors: ["#663834", "#412942", "#232034"],
        },
      },
    },
    cream: {
      ring: "dust",
      layers: {
        GasLayers: {
          colors: ["#f2edd9", "#caa58c", "#7a5a50"],
          dark_colors: ["#4f3d3b", "#2d2d39", "#1c1c27"],
        },
      },
    },
    neptune: {
      ring: "ice",
      layers: {
        GasLayers: {
          colors: ["#9dd5f1", "#4ea2d5", "#4060a6"],
          dark_colors: ["#2a3f73", "#22315c", "#1e1e3d"],
        },
      },
    },
    mint: {
      ring: "teal",
      layers: {
        GasLayers: {
          colors: ["#caf2de", "#7fd1c3", "#4e9b91"],
          dark_colors: ["#325e6e", "#263f52", "#1e2538"],
        },
      },
    },
    amethyst: {
      ring: "violet",
      layers: {
        GasLayers: {
          colors: ["#dbc3f6", "#aa7cdd", "#7750a8"],
          dark_colors: ["#513271", "#302750", "#1f1a33"],
        },
      },
    },
    crimson: {
      ring: "rose",
      layers: {
        GasLayers: {
          colors: ["#eaad79", "#c2554c", "#7f2c3d"],
          dark_colors: ["#4f1f2d", "#371a22", "#1f141f"],
        },
      },
    },
  },
  "ice-world": {
    glacier: {
      ring: "ice",
      layers: {
        Land: ["#fffdfe", "#d1d0e1", "#958eb7"],
        Lakes: ["#50a3ba", "#486984", "#3b3f5e"],
      },
    },
    "teal-ice": {
      ring: "teal",
      layers: {
        Land: ["#fff9fb", "#bfe8df", "#80b2be"],
        Lakes: ["#408fa7", "#345e7c", "#1e415a"],
      },
    },
    "rose-frost": {
      ring: "rose",
      layers: {
        Land: ["#fff7fa", "#e6cdda", "#b78e9f"],
        Lakes: ["#7b6bb3", "#554883", "#31345e"],
      },
    },
    methane: {
      ring: "gold",
      layers: {
        Land: ["#fffbea", "#e8ddb8", "#b7a17f"],
        Lakes: ["#d89b5a", "#a4613a", "#6b3b36"],
      },
    },
    algae: {
      ring: "dust",
      layers: {
        Land: ["#f3f3f9", "#cdcddd", "#89a6a1"],
        Lakes: ["#49a67e", "#356b56", "#253f4c"],
      },
    },
    "deep-blue": {
      ring: "violet",
      layers: {
        Land: ["#e3efff", "#a0c2e8", "#6387c2"],
        Lakes: ["#3052a6", "#313272", "#212047"],
      },
    },
  },
  "lava-world": {
    molten: {
      ring: "dust",
      layers: {
        Land: ["#904d52", "#53333b", "#3a2a3a"],
        Craters: ["#53333b", "#3a2a3a"],
        LavaRivers: ["#fd8b28", "#e64441", "#ad2f43"],
      },
    },
    basalt: {
      ring: "tan",
      layers: {
        Land: ["#4b4b59", "#31313e", "#20202a"],
        Craters: ["#31313e", "#20202a"],
        LavaRivers: ["#ffb163", "#f17933", "#c2433b"],
      },
    },
    sulfur: {
      ring: "gold",
      layers: {
        Land: ["#725b48", "#4d3f35", "#2c2c34"],
        Craters: ["#4d3f35", "#2c2c34"],
        LavaRivers: ["#ffef7e", "#edc13f", "#c28a2f"],
      },
    },
    "blue-fire": {
      ring: "ice",
      layers: {
        Land: ["#485673", "#2c3750", "#22233a"],
        Craters: ["#2c3750", "#22233a"],
        LavaRivers: ["#a6f5fe", "#56c0f3", "#077ebe"],
      },
    },
    ash: {
      ring: "rose",
      layers: {
        Land: ["#9e9ea4", "#65656b", "#41414c"],
        Craters: ["#65656b", "#41414c"],
        LavaRivers: ["#ffb163", "#ee6316", "#b0312a"],
      },
    },
    venom: {
      ring: "teal",
      layers: {
        Land: ["#4e5b43", "#353e2e", "#26262f"],
        Craters: ["#353e2e", "#26262f"],
        LavaRivers: ["#d9ff85", "#a0de47", "#6aa329"],
      },
    },
  },
  asteroid: {
    stone: { layers: { Asteroid: ["#a2a7c2", "#486984", "#3b3f5e"] } },
    clay: { layers: { Asteroid: ["#b49e8b", "#6a5b4e", "#37373f"] } },
    rust: { layers: { Asteroid: ["#c3896f", "#7f4943", "#4a2c34"] } },
    iron: { layers: { Asteroid: ["#89859a", "#545066", "#31313e"] } },
    ice: { layers: { Asteroid: ["#ddf1fe", "#91b2da", "#526a99"] } },
    gold: { layers: { Asteroid: ["#e2c16b", "#a17643", "#5d4433"] } },
  },
  "black-hole": {
    fire: {
      layers: {
        BlackHole: ["#262736", "#fffef3", "#ed7b3a"],
        Disk: ["#fffef3", "#fff18b", "#ffb66b", "#ed7b3a", "#bd4038"],
      },
    },
    blue: {
      layers: {
        BlackHole: ["#262736", "#fbf4fc", "#5a90e0"],
        Disk: ["#fbf4fc", "#c4deff", "#7cb1f0", "#3a70d9", "#3e3ea5"],
      },
    },
    violet: {
      layers: {
        BlackHole: ["#262736", "#fcf1ff", "#a564e9"],
        Disk: ["#fcf1ff", "#f2b7fd", "#d87ce7", "#9753df", "#6c32a5"],
      },
    },
    red: {
      layers: {
        BlackHole: ["#262736", "#faead6", "#d94943"],
        Disk: ["#faead6", "#f6b77a", "#ed7533", "#c24038", "#7e243a"],
      },
    },
    teal: {
      layers: {
        BlackHole: ["#262736", "#fff7fa", "#33c2b0"],
        Disk: ["#fff7fa", "#a2f0e0", "#5ad1bf", "#349f93", "#25667b"],
      },
    },
    "white-gold": {
      layers: {
        BlackHole: ["#262736", "#ffffff", "#e0b54f"],
        Disk: ["#ffffff", "#fff4c6", "#f1d47f", "#c89c50", "#90683e"],
      },
    },
  },
  galaxy: {
    classic: {
      layers: {
        Galaxy: [
          "#fffef3",
          "#ffe990",
          "#afe16b",
          "#5da66c",
          "#3b5c68",
          "#31394d",
          "#302a48",
        ],
      },
    },
    blue: {
      layers: {
        Galaxy: [
          "#ffffff",
          "#d9f0ff",
          "#a2c7f1",
          "#6292d8",
          "#4261a6",
          "#36387a",
          "#222050",
        ],
      },
    },
    rose: {
      layers: {
        Galaxy: [
          "#fcf5fb",
          "#ffd0d6",
          "#f39fa9",
          "#c66a8f",
          "#894c8e",
          "#613263",
          "#34224a",
        ],
      },
    },
    gold: {
      layers: {
        Galaxy: [
          "#fffbea",
          "#fbeaa7",
          "#ecc46a",
          "#bd8d46",
          "#8f5a3f",
          "#5c3a37",
          "#312431",
        ],
      },
    },
    violet: {
      layers: {
        Galaxy: [
          "#fef4fc",
          "#e2c7fe",
          "#b3a1f2",
          "#886cda",
          "#6147a6",
          "#422e72",
          "#271e46",
        ],
      },
    },
    teal: {
      layers: {
        Galaxy: [
          "#fffbfc",
          "#c6fff3",
          "#84f0dd",
          "#45c2b1",
          "#328a81",
          "#22576a",
          "#252e47",
        ],
      },
    },
  },
  "artificial-star": {
    "blue-white": {
      layers: {
        Blobs: ["#c4deff"],
        Hull: [
          "#ffffff",
          "#aad1ff",
          "#8e92ad",
          "#5f6480",
          "#3c3f57",
          "#212233",
        ],
      },
    },
    white: {
      layers: {
        Blobs: ["#f2f2fe"],
        Hull: [
          "#ffffff",
          "#ececfe",
          "#8e92ad",
          "#5f6480",
          "#3c3f57",
          "#212233",
        ],
      },
    },
    "ice-blue": {
      layers: {
        Blobs: ["#85d3f9"],
        Hull: [
          "#faf3ff",
          "#58c9fd",
          "#7b90b0",
          "#516283",
          "#33405e",
          "#1b2338",
        ],
      },
    },
    gold: {
      layers: {
        Blobs: ["#fde68a"],
        Hull: [
          "#fffbeb",
          "#fcd34d",
          "#8e92ad",
          "#5f6480",
          "#3c3f57",
          "#212233",
        ],
      },
    },
    emerald: {
      layers: {
        Blobs: ["#a7f3d0"],
        Hull: [
          "#ecfdf5",
          "#6ee7b7",
          "#8e92ad",
          "#5f6480",
          "#3c3f57",
          "#212233",
        ],
      },
    },
    violet: {
      layers: {
        Blobs: ["#ddd6fe"],
        Hull: [
          "#a78bfa",
          "#8b5cf6",
          "#ffffff",
          "#e2e8f0",
          "#94a3b8",
          "#475569",
        ],
      },
    },
    porcelain: {
      layers: {
        Blobs: ["#fde68a"],
        Hull: [
          "#fde047",
          "#fbbf24",
          "#ffffff",
          "#e2e8f0",
          "#94a3b8",
          "#475569",
        ],
      },
    },
    cyan: {
      layers: {
        Blobs: ["#a5f3fc"],
        Hull: [
          "#ffffff",
          "#22d3ee",
          "#ecfeff",
          "#cffafe",
          "#a5f3fc",
          "#67e8f9",
        ],
      },
    },
  },
};

// Cloud colours for each type that can have clouds.
export const CLOUDS: Partial<Record<PlanetType, string[]>> = {
  "terran-wet": ["#f7fee7", "#e0e0e8", "#686f99", "#434873"],
  islands: ["#e0e0e8", "#a2a7c2", "#686f99", "#434873"],
  "ice-world": ["#e0f2fe", "#bbe5fb", "#5772a5", "#434873"],
  "lava-world": ["#82828c", "#61616c", "#3b3b49", "#242330"],
  "terran-dry": ["#f1d7b9", "#cfb693", "#8b6f5f", "#5c4543"],
};

// Stars pick from named suns rather than hue shifts, so a blue star never
// turns yellow.
export const SUNS: Record<PaletteId<"star">, Sun> = {
  yellow: {
    blob: "#fffded",
    star: ["#fffded", "#fbd861", "#f68837", "#9e3715"],
    flare: ["#fbd861", "#fffded"],
  },
  blue: {
    blob: "#fffeef",
    star: ["#f7fee7", "#74d6c5", "#2890ae", "#063e5e"],
    flare: ["#74d6c5", "#fffeef"],
  },
  red: {
    blob: "#fcdcb6",
    star: ["#ffe0ba", "#fa9139", "#cc3731", "#661012"],
    flare: ["#fa9139", "#ffe0ba"],
  },
  white: {
    blob: "#ffffff",
    star: ["#ffffff", "#dee5ff", "#a4b1f2", "#4f5699"],
    flare: ["#dee5ff", "#ffffff"],
  },
  orange: {
    blob: "#fdf3cc",
    star: ["#fdf3c7", "#ffb264", "#e7692c", "#802a0a"],
    flare: ["#ffb264", "#fdf3c7"],
  },
  corrupted: {
    blob: "#f1fdd5",
    star: ["#ebfec4", "#a7e34b", "#7d4eb5", "#3a195b"],
    flare: ["#a7e34b", "#ebfec4"],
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
    "#070610",
    "#08141e",
    "#0e2a3f",
    "#1e3a4e",
    "#4d495f",
    "#846269",
    "#997576",
    "#c5a28c",
    "#f2d8ba",
  ],
  verdant: [
    "#000a03",
    "#090812",
    "#122317",
    "#203a28",
    "#345d3f",
    "#537f5c",
    "#7fa45e",
    "#b6de85",
    "#efffcb",
  ],
  ice: [
    "#0f1937",
    "#1c294e",
    "#344878",
    "#3875a1",
    "#89cbd8",
    "#748c9e",
    "#a6bcc8",
    "#dedeea",
    "#ffffff",
  ],
  ember: [
    "#16161c",
    "#1f1f2b",
    "#41230c",
    "#963d36",
    "#ca5a30",
    "#fc7c16",
    "#f5984c",
    "#e8c375",
    "#ead382",
  ],
  orchid: [
    "#040219",
    "#101029",
    "#2f1e5c",
    "#6b439a",
    "#93189e",
    "#d93df0",
    "#e997f7",
    "#ffd3d8",
    "#fff4fc",
  ],
  autumn: [
    "#1b1b25",
    "#57333c",
    "#8b4049",
    "#ac6c42",
    "#c9a15a",
    "#505262",
    "#64777f",
    "#8ea091",
    "#bcd0a8",
  ],
  gold: [
    "#000000",
    "#000000",
    "#0a0a0a",
    "#191919",
    "#543e2e",
    "#a27035",
    "#b88b4a",
    "#e2c87c",
    "#fff6fb",
  ],
  synthwave: [
    "#110927",
    "#271156",
    "#af1c57",
    "#ff4f6d",
    "#fa8629",
    "#ffd955",
    "#3268dc",
    "#4ce5f9",
    "#fef7fa",
  ],
  candy: [
    "#262630",
    "#73464b",
    "#ac5670",
    "#ee6a7b",
    "#ffa7a7",
    "#3caac4",
    "#7adbb2",
    "#fce17e",
    "#fbe9d3",
  ],
  amber: [
    "#08141e",
    "#202020",
    "#393939",
    "#725956",
    "#ba8055",
    "#331c16",
    "#563227",
    "#a86e1f",
    "#f7cc26",
  ],
  sunset: [
    "#00172a",
    "#082c44",
    "#1c3d55",
    "#534e68",
    "#906973",
    "#d1805c",
    "#feab5c",
    "#ffd4a3",
    "#feedd6",
  ],
  nova: [
    "#020104",
    "#1b1b22",
    "#362365",
    "#444a77",
    "#5b85a4",
    "#941439",
    "#c81e1f",
    "#e45b1d",
    "#d59c25",
  ],
  twilight: [
    "#06060a",
    "#11111f",
    "#1c1d33",
    "#262744",
    "#474e7e",
    "#916b96",
    "#c69fa2",
    "#f4d2ac",
    "#f8f4fb",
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
