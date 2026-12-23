import type { TFunction } from "i18next";

import { snapToGrid } from "lib/worldMap/content";
import { Point, WorldMapGrid } from "lib/worldMap/grid";

import { IWorldEntry } from "services/worldEntries.service";
import { IWorldMapIcon } from "services/worldMaps.service";

import { categoryIconName } from "../categories/categoryIcons";

// Everything put down on one spot of a map: places and icons. A spot holding
// several is drawn as one marker that lists them.
export interface WorldMapSpot {
  // A lone place's entry id, a lone icon's `getIconMarkerId`, or the spot
  // itself when it holds several, so a drag knows what it carried.
  id: string;
  point: Point;
  entries: IWorldEntry[];
  icons: IWorldMapIcon[];
}

// Icons' marker ids carry a prefix, so they can't be taken for an entry's.
const ICON_ID_PREFIX = "icon:";

export function getIconMarkerId(iconId: string) {
  return ICON_ID_PREFIX + iconId;
}

// The icon an id names, or undefined for anything else.
export function parseIconMarkerId(id: string): string | undefined {
  return id.startsWith(ICON_ID_PREFIX)
    ? id.slice(ICON_ID_PREFIX.length)
    : undefined;
}

export function getWorldMapIconName(icon: IWorldMapIcon) {
  return icon.label ?? categoryIconName(icon.icon.key);
}

// Gathers pinned places and icons into spots by where they are drawn. Places
// sort by name, then icons by name.
export function groupWorldMapSpots(
  grid: WorldMapGrid,
  pinned: { entry: IWorldEntry; point: Point }[],
  icons: IWorldMapIcon[],
): WorldMapSpot[] {
  const spots = new Map<string, WorldMapSpot>();
  const spotAt = (point: Point) => {
    const snapped = snapToGrid(grid, point);
    const key = `${snapped.x},${snapped.y}`;
    let spot = spots.get(key);
    if (!spot) {
      spot = { id: key, point: snapped, entries: [], icons: [] };
      spots.set(key, spot);
    }
    return spot;
  };
  pinned.forEach(({ entry, point }) => spotAt(point).entries.push(entry));
  icons.forEach((icon) => spotAt(icon).icons.push(icon));
  return [...spots.values()].map((spot) => {
    spot.entries.sort((a, b) => a.name.localeCompare(b.name));
    spot.icons.sort((a, b) =>
      getWorldMapIconName(a).localeCompare(getWorldMapIconName(b)),
    );
    const lone = spot.entries.length + spot.icons.length === 1;
    return {
      ...spot,
      id: !lone
        ? spot.id
        : spot.entries.length
          ? spot.entries[0].id
          : getIconMarkerId(spot.icons[0].id),
    };
  });
}

// What a spot's marker is called: its one thing's name, or a count.
export function getWorldMapSpotLabel(
  t: TFunction,
  entries: IWorldEntry[],
  icons: IWorldMapIcon[],
): string {
  if (entries.length + icons.length === 1)
    return entries[0]?.name ?? getWorldMapIconName(icons[0]);
  if (!icons.length)
    return t("worlds.maps.pin-group", "{{count}} places", {
      count: entries.length,
    });
  const iconCount = t("worlds.maps.spot.icons", "{{count}} icons", {
    count: icons.length,
    defaultValue_one: "{{count}} icon",
  });
  if (!entries.length) return iconCount;
  return t("worlds.maps.spot.places-and-icons", "{{places}} and {{icons}}", {
    places: t("worlds.maps.spot.places", "{{count}} places", {
      count: entries.length,
      defaultValue_one: "{{count}} place",
    }),
    icons: iconCount,
  });
}
