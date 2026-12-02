import { KeyboardEvent, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
} from "ui/components/List";
import { SearchField } from "ui/components/SearchField";
import { Text } from "ui/components/Text";
import { Icon, MapPinPlusIcon } from "ui/icons";
import { Box } from "ui/primitives";

import { useIsTouchDevice } from "hooks/useIsTouchDevice";

import { useWorldStore } from "stores/world.store";

import { getLocationTypeIcon } from "lib/worldMap/locationTypeIcons";

import { WorldCategoryIcon } from "../categories/WorldCategoryIcon";
import { WorldMapPinIcon } from "./WorldMapPinIcon";
import { WorldMapPlaceOption, WorldMapPlaceWhere } from "./useWorldMapPins";
import { WorldMapPinTarget } from "./worldMapTools";

const GROUPS: WorldMapPlaceWhere[] = ["inside", "pinned", "elsewhere"];
const ROW_SELECTOR = "[data-list-button]";

function matches(text: string, query: string): boolean {
  return text.toLocaleLowerCase().includes(query);
}

export interface WorldMapPinMenuProps {
  mapName: string;
  places: WorldMapPlaceOption[];
  target: WorldMapPinTarget;
  onTargetChange: (target: WorldMapPinTarget) => void;
  locationTypes: string[];
  onClose: () => void;
}

// The pin tool's popup, one searchable list: a new place of a Location Type,
// then existing places (in this entry and not on the map yet, already on the
// map, and elsewhere in the world, which pinning moves in here). Choosing one
// closes it; the next tap on the map puts it down.
export function WorldMapPinMenu(props: WorldMapPinMenuProps) {
  const { mapName, places, target, onTargetChange, locationTypes, onClose } =
    props;
  const { t } = useTranslation();
  // A phone's keyboard would cover the list, so only pointers with a
  // keyboard start in the field.
  const touch = useIsTouchDevice();
  // The map is always inside the loaded world.
  const settingKey = useWorldStore((store) => store.world?.settingKey);
  const id = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const [search, setSearch] = useState("");
  const query = search.trim().toLocaleLowerCase();

  const otherLabel = t("worlds.maps.pins.other", "Other place");
  const newTypes = [...locationTypes, null].filter(
    (type) => !query || matches(type ?? otherLabel, query),
  );
  const groupLabels: Record<WorldMapPlaceWhere, string> = {
    inside: t("worlds.maps.pins.not-on-map-in", "In {{name}}, not on the map", {
      name: mapName,
    }),
    pinned: t("worlds.maps.pins.on-map", "On the map"),
    elsewhere: t(
      "worlds.maps.pins.elsewhere",
      "Elsewhere (moves into {{name}})",
      { name: mapName },
    ),
  };
  const groups = GROUPS.map((where) => ({
    where,
    places: places
      .filter(
        (place) =>
          place.where === where && (!query || matches(place.entry.name, query)),
      )
      .sort((a, b) => a.entry.name.localeCompare(b.entry.name)),
  })).filter((group) => group.places.length > 0);

  const choose = (next: WorldMapPinTarget) => {
    onTargetChange(next);
    onClose();
  };
  const rows = () => [
    ...(listRef.current?.querySelectorAll<HTMLElement>(ROW_SELECTOR) ?? []),
  ];
  // Down from the search goes into the list; Enter there picks the first
  // match.
  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      rows()[0]?.focus();
    } else if (event.key === "Enter") {
      event.preventDefault();
      rows()[0]?.click();
    }
  };
  // Up and down move between rows, as in a menu.
  const onListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const all = rows();
    const index = all.indexOf(document.activeElement as HTMLElement);
    if (index < 0) return;
    event.preventDefault();
    all[index + (event.key === "ArrowDown" ? 1 : -1)]?.focus();
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap="2"
      width="320px"
      maxWidth="100%"
    >
      <SearchField
        label={t("worlds.maps.pins.search", "Search places")}
        placeholder={t("worlds.maps.pins.search", "Search places")}
        autoFocus={!touch}
        value={search}
        onValueChange={setSearch}
        onKeyDown={onSearchKeyDown}
        aria-controls={id}
      />
      <Box
        maxHeight={{ base: "50vh", sm: "360px" }}
        overflowY="auto"
        marginInline="-2"
      >
        <List
          id={id}
          ref={listRef}
          dense
          inset
          aria-label={t("worlds.maps.pins.choose", "What to add to the map")}
          onKeyDown={onListKeyDown}
        >
          {newTypes.length > 0 && (
            <ListSubheader>
              {t("worlds.maps.pins.new", "New place")}
            </ListSubheader>
          )}
          {newTypes.map((type) => {
            const chosen =
              target.type === "new" && target.locationType === type;
            const icon = getLocationTypeIcon(type ?? undefined, settingKey);
            return (
              <ListItem key={`new-${type ?? ""}`}>
                <ListItemButton
                  selected={chosen}
                  aria-pressed={chosen}
                  onClick={() => choose({ type: "new", locationType: type })}
                >
                  <ListItemIcon>
                    {icon ? (
                      <WorldCategoryIcon icon={icon} size="small" />
                    ) : (
                      <Icon icon={MapPinPlusIcon} size="md" />
                    )}
                  </ListItemIcon>
                  <ListItemText primary={type ?? otherLabel} />
                </ListItemButton>
              </ListItem>
            );
          })}
          {groups.flatMap((group) => [
            <ListSubheader key={group.where} divided>
              {groupLabels[group.where]}
            </ListSubheader>,
            ...group.places.map((place) => {
              const chosen =
                target.type === "entry" && target.entryId === place.entry.id;
              return (
                <ListItem key={place.entry.id}>
                  <ListItemButton
                    selected={chosen}
                    aria-pressed={chosen}
                    onClick={() =>
                      choose({ type: "entry", entryId: place.entry.id })
                    }
                  >
                    <ListItemIcon>
                      <WorldMapPinIcon entry={place.entry} />
                    </ListItemIcon>
                    <ListItemText
                      primary={place.entry.name}
                      secondary={
                        place.where === "elsewhere"
                          ? (place.parentName ??
                            t(
                              "worlds.maps.pins.top-level",
                              "Not inside anything",
                            ))
                          : undefined
                      }
                    />
                  </ListItemButton>
                </ListItem>
              );
            }),
          ])}
          {newTypes.length === 0 && groups.length === 0 && (
            <Text
              as="li"
              variant="bodySm"
              color="muted"
              css={{ paddingInline: "3", paddingBlock: "2" }}
            >
              {t("worlds.maps.pins.no-matches", "No places match")}
            </Text>
          )}
        </List>
      </Box>
    </Box>
  );
}
