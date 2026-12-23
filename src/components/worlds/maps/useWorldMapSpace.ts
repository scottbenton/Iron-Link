import type { SpaceBackground } from "lib/pixelArt/pixelArtSettings";

import { IWorldEntry } from "services/worldEntries.service";
import { IWorldMap } from "services/worldMaps.service";

import { useWorldEntryStarforgedLook } from "../entries/useWorldEntryInheritedIcon";

// The space a map draws behind it: its own, else, for a map with no
// background image, the space its Starforged sector's Region gives it.
export function useWorldMapSpace(
  entry: Pick<IWorldEntry, "id" | "worldId" | "categoryId">,
  map: Pick<IWorldMap, "space" | "background"> | null | undefined,
): SpaceBackground | null {
  const look = useWorldEntryStarforgedLook(entry);
  if (!map) return null;
  if (map.space) return map.space;
  return map.background ? null : (look?.space ?? null);
}
