import type { HexCell } from "./hexGrid";

/**
 * The sample map: a stretch of the Ironlands painted the way the app's map
 * paints, one terrain to a cell, in the paint tool's own colours. Every row
 * is one line of cells, west to east.
 *
 *   ~ water   . sand   g grass   f tree cover
 *   d dirt    r rock   s snow
 */
export const SAMPLE_MAP_ROWS = [
  "~~~~~~~~~.ggggfffffffgggggdrrrssrrd",
  "~~~~~~~~.gggfffffffffggggdrrssssrrd",
  "~~~~~~~..ggffffffffffgggddrrsssrrdd",
  "~~~~~~..gggfffffffffggggdrrrssrrrdg",
  "~~~~~..ggggggffffffggggddrrrrrrrddg",
  "~~~~~.gggggggggfffgggggdddrrrrrddgg",
  "~~~~..gggggggggggggggggggdddrrdddgg",
  "~~~~.gggggg~~ggggggggggggggdddddggg",
  "~~~..ggggg~~~~gggggggggggggggddgggg",
  "~~~.gggggg~~~~~gggggggggggggggggggf",
  "~~~.ggggggg~~~ggggggggggggggggggfff",
  "~~~..gggggggggggggggggggggggggggfff",
  "~~~~.ggggggggggggggddggggggggggffff",
  "~~~~..gggggggggggddddddgggggggfffff",
  "~~~~~.ggggggggggddddddddggggggfffff",
  "~~~~~..ggggggggggdddddggggggggfffff",
  "~~~~~~.ggggfffgggggggggggggggggggff",
  "~~~~~~..ggfffffggggggggggg..ggggggg",
  "~~~~~~~.gfffffffgggggggg..~~..ggggg",
  "~~~~~~~..gfffffggggggg...~~~~~..ggg",
  "~~~~~~~~..gggggggggg...~~~~~~~~~..g",
  "~~~~~~~~~.....gg.....~~~~~~~~~~~~~.",
];

export const SAMPLE_MAP_TERRAIN: Record<string, string> = {
  "~": "#415c6b",
  ".": "#caa967",
  g: "#576e3b",
  f: "#3d532d",
  d: "#533f28",
  r: "#5b5b53",
  s: "#b4bfbf",
};

/** The colour roads are drawn in, the same in light and dark. */
export const SAMPLE_MAP_ROAD_COLOR = "#e8d9b0";

/** Behind the cells, where the map runs out. */
export const SAMPLE_MAP_BACKGROUND = "#1c1d22";

const cell = (col: number, row: number): HexCell => ({ col, row });

/** The river: out of the mountains, through the mere, and down to the sea. */
export const SAMPLE_MAP_RIVERS: HexCell[][] = [
  [cell(27, 5), cell(23, 6), cell(19, 8), cell(14, 8)],
  [cell(10, 9), cell(7, 10), cell(3, 10)],
];

/**
 * Roads: from the landing on the coast to Hollowmere, on east under the
 * mountains to Greywatch, and a track north into the Thornwood.
 */
export const SAMPLE_MAP_ROADS: HexCell[][] = [
  [cell(5, 13), cell(9, 12), cell(15, 11), cell(20, 10), cell(27, 8)],
  [cell(15, 11), cell(16, 6), cell(15, 3)],
];

export type SampleMapPlaceKind =
  | "settlement"
  | "hold"
  | "harbour"
  | "wood"
  | "landmark"
  | "camp";

export interface SampleMapPlace {
  name: string;
  kind: SampleMapPlaceKind;
  cell: HexCell;
}

/** Where each place stands. Their names are in `useSampleMapPlaces`. */
export const SAMPLE_MAP_PLACE_CELLS = {
  hollowmere: cell(15, 11),
  greywatch: cell(27, 8),
  landing: cell(5, 13),
  thornwood: cell(15, 3),
  pillar: cell(19, 14),
  camp: cell(20, 10),
};
