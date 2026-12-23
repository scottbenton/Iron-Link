import { TFunction } from "i18next";

import { WorldMapCell } from "lib/worldMap/chunks";
import { PaintTool } from "lib/worldMap/paint";

// The tool in hand: panning, one of the paint tools, placing pins, placing
// icons, or moving the background image.
export type WorldMapTool = "pan" | PaintTool | "pin" | "icon" | "background";

// What the pin tool puts down: an entry already inside this one, or a new
// place, optionally of a Location Type.
export type WorldMapPinTarget =
  | { type: "entry"; entryId: string }
  | { type: "new"; locationType: string | null };

export function isPaintTool(tool: WorldMapTool): tool is PaintTool {
  return tool === "brush" || tool === "path" || tool === "eraser";
}

export function getTerrainLabel(t: TFunction, key: string): string {
  switch (key) {
    case "grass":
      return t("worlds.maps.terrain.grass", "Grass");
    case "treeCover":
      return t("worlds.maps.terrain.tree-cover", "Forest");
    case "water":
      return t("worlds.maps.terrain.water", "Water");
    case "sand":
      return t("worlds.maps.terrain.sand", "Sand");
    case "dirt":
      return t("worlds.maps.terrain.dirt", "Dirt");
    case "rock":
      return t("worlds.maps.terrain.rock", "Rock");
    case "snow":
      return t("worlds.maps.terrain.snow", "Snow");
    case "mesa":
      return t("worlds.maps.terrain.mesa", "Mesa");
    case "cherry":
      return t("worlds.maps.terrain.cherry", "Blossom");
    case "magma":
      return t("worlds.maps.terrain.magma", "Magma");
    case "amethyst":
      return t("worlds.maps.terrain.amethyst", "Amethyst");
    case "basalt":
      return t("worlds.maps.terrain.basalt", "Basalt");
    default:
      return key;
  }
}

// What a painted cell holds, in words, for the keyboard's highlighted cell.
export function describeWorldMapCell(
  t: TFunction,
  cell: WorldMapCell | undefined,
): string {
  const terrain = cell?.c ? getTerrainLabel(t, cell.c) : undefined;
  if (terrain && cell?.p)
    return t("worlds.maps.cell.terrain-and-path", "{{terrain}} with a path", {
      terrain,
    });
  if (terrain) return terrain;
  if (cell?.p) return t("worlds.maps.cell.path", "Path");
  return t("worlds.maps.cell.empty", "Empty");
}
