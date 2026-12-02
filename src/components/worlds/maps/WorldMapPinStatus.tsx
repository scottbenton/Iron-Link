import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { Text } from "ui/components/Text";
import { Icon, MapPinPlusIcon, TrashIcon } from "ui/icons";
import { Box } from "ui/primitives";

import { useWorldStore } from "stores/world.store";

import { getLocationTypeIcon } from "lib/worldMap/locationTypeIcons";

import { IWorldEntry } from "services/worldEntries.service";

import { WorldCategoryIcon } from "../categories/WorldCategoryIcon";
import { WorldMapFloatingPanel } from "./WorldMapFloatingPanel";
import { WorldMapPinIcon } from "./WorldMapPinIcon";
import { WorldMapPlaceOption } from "./useWorldMapPins";
import { WorldMapPinTarget } from "./worldMapTools";

// Over the map, top left, while the pin tool is in hand: what a tap puts
// down, and a way to take it off the map when it is already there.
export interface WorldMapPinStatusProps {
  mapName: string;
  places: WorldMapPlaceOption[];
  target: WorldMapPinTarget;
  onRemove: (entry: IWorldEntry) => void;
  busy: boolean;
}

export function WorldMapPinStatus(props: WorldMapPinStatusProps) {
  const { mapName, places, target, onRemove, busy } = props;
  const { t } = useTranslation();
  // The map is always inside the loaded world.
  const settingKey = useWorldStore((store) => store.world?.settingKey);
  const place =
    target.type === "entry"
      ? places.find((option) => option.entry.id === target.entryId)
      : undefined;
  const typeIcon =
    target.type === "new"
      ? getLocationTypeIcon(target.locationType ?? undefined, settingKey)
      : undefined;
  const name =
    target.type === "new"
      ? t("worlds.maps.pins.new-of-type", "A new {{type}}", {
          type:
            target.locationType ?? t("worlds.maps.pins.place-lower", "place"),
        })
      : (place?.entry.name ?? "");
  const hint =
    target.type === "new"
      ? t("worlds.maps.pins.hint-new", "Pick a spot on the map to add it")
      : place?.where === "pinned"
        ? t(
            "worlds.maps.pins.hint-move",
            "Pick a new spot or drag its pin to move it",
          )
        : place?.where === "elsewhere"
          ? t(
              "worlds.maps.pins.hint-elsewhere",
              "Pick a spot to move it into {{name}} and pin it",
              { name: mapName },
            )
          : t(
              "worlds.maps.pins.hint-place",
              "Pick a spot on the map to pin it",
            );

  return (
    <WorldMapFloatingPanel role="status">
      <Box display="flex" flex="none" color="fg.muted">
        {place ? (
          <WorldMapPinIcon entry={place.entry} />
        ) : typeIcon ? (
          <WorldCategoryIcon icon={typeIcon} size="small" />
        ) : (
          <Icon icon={MapPinPlusIcon} size="md" />
        )}
      </Box>
      <Box minWidth="0">
        <Text variant="bodySm" weight="medium" truncate>
          {name}
        </Text>
        <Text variant="caption" color="muted" as="p" truncate>
          {hint}
        </Text>
      </Box>
      {place?.where === "pinned" && (
        <Button
          size="sm"
          variant="ghost"
          startIcon={<TrashIcon />}
          disabled={busy}
          onClick={() => onRemove(place.entry)}
          css={{ flex: "none", marginInlineEnd: "-2" }}
        >
          {t("worlds.maps.pins.remove", "Remove from map")}
        </Button>
      )}
    </WorldMapFloatingPanel>
  );
}
