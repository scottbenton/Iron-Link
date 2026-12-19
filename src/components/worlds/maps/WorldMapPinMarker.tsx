import {
  CSSProperties,
  DragEvent,
  MouseEvent,
  ReactNode,
  PointerEvent as ReactPointerEvent,
  useEffect,
  useState,
} from "react";
import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { Menu, MenuContent, MenuItem, MenuLinkItem } from "ui/components/Menu";
import { Text } from "ui/components/Text";
import { Box } from "ui/primitives";

import { Point } from "lib/worldMap/grid";

import { IWorldEntry } from "services/worldEntries.service";
import { IWorldMapIcon } from "services/worldMaps.service";

import { WorldCategoryIcon } from "../categories/WorldCategoryIcon";
import type { WorldNavigation } from "../worldNavigation";
import { WorldMapPinIcon } from "./WorldMapPinIcon";
import {
  DOT,
  MIN_ICON,
  WorldMapMarkerLook,
  getPinIconSize,
  markerLabelCss,
  markerProps,
  placeMarker,
} from "./worldMapMarkers";
import {
  getIconMarkerId,
  getWorldMapIconName,
  getWorldMapSpotLabel,
} from "./worldMapSpots";

// One thing on the spot: a place, or an icon put down without one.
interface SpotItem {
  // An entry's id, or the icon's marker id.
  id: string;
  name: string;
  entry?: IWorldEntry;
  icon?: IWorldMapIcon;
}

// A pin is its place's icon on a solid disc, which keeps glyphs readable on
// any terrain or image, whatever their own shape. The glyph's margin inside
// its disc, as a share of the disc:
const TILE_PADDING = 0.17;

// The icon fills the disc: glyphs, tiles and pictures alike. The icon sets
// its own size for its other uses, so this one has to win outright.
const discFill = {
  "& > :not([data-pin-count])": {
    width: "100% !important",
    height: "100% !important",
    minWidth: "0",
    background: "transparent",
  },
  "& svg": { width: "100%", height: "100%" },
  "& [data-generated-planet]": {
    width: "100% !important",
    height: "100% !important",
    background: "transparent !important",
    overflow: "visible !important",
    filter: "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.6))",
  },
  "& .world-entry-image": { borderRadius: "full" },
  // A generated planet sits straight on the map, with no disc behind it; a
  // selected one keeps the disc's accent edge.
  "&:has([data-generated-planet])": {
    padding: "0 !important",
    background: "transparent",
    boxShadow: "none",
  },
  "&:has([data-generated-planet]):not([data-selected])": {
    borderColor: "transparent",
  },
} as const;

export interface WorldMapPinMarkerProps {
  entries: IWorldEntry[];
  /** Icons on the same spot, listed after the places. */
  icons?: IWorldMapIcon[];
  screen: Point;
  /** The map's zoom, which sizes the pin. */
  scale: number;
  showLabel: boolean;
  /** Without navigation (the second screen) the marker is only a picture. */
  navigation?: Pick<WorldNavigation, "getLinkProps">;
  onSelect?: (entry: IWorldEntry) => void;
  /** Editors open an icon in the list to change or remove it. */
  onEditIcon?: (icon: IWorldMapIcon) => void;
  /**
   * Without an id the whole marker is being dragged; with one, the place
   * (its entry id) or icon (its marker id) dragged out of the list.
   */
  onDragStart?: (event: ReactPointerEvent<HTMLElement>, id?: string) => void;
  /**
   * The id being dragged (one of the spot's things, or anything else for
   * the whole marker) and where it is.
   */
  dragging?: { id: string; screen: Point } | null;
  selected?: boolean;
  /**
   * Pointers go through to the map, so a brush or path stroke can start on
   * a place and run through it.
   */
  passThrough?: boolean;
}

// Entries pinned to one spot on the map, and any icons put down there. A
// single pin opens its entry; a spot holding several things lists them first,
// and shows the first one's icon with a count, which then stands for the
// names. A lone thing's name shows once the map is zoomed in far enough to
// fit it. With the pin tool in hand, choosing a pin
// selects it instead (`onSelect`), dragging the marker moves everything on
// the spot, and dragging one thing out of the list moves just that one.
export function WorldMapPinMarker(props: WorldMapPinMarkerProps) {
  const {
    entries,
    icons = [],
    screen,
    scale,
    showLabel,
    navigation,
    onSelect,
    onEditIcon,
    onDragStart,
    dragging,
    selected,
    passThrough,
  } = props;
  const { t } = useTranslation();
  const [listOpen, setListOpen] = useState(false);
  // The marker the list opened from, to place it against and return focus to.
  const [marker, setMarker] = useState<HTMLElement | null>(null);
  const items: SpotItem[] = [
    ...entries.map((entry) => ({ id: entry.id, name: entry.name, entry })),
    ...icons.map((icon) => ({
      id: getIconMarkerId(icon.id),
      name: getWorldMapIconName(icon),
      icon,
    })),
  ];
  const draggedItem = items.find((item) => item.id === dragging?.id);
  const draggingOut = !!draggedItem && items.length > 1;
  // Hide the list once a place is dragged out of it. It stays mounted, as the
  // row being dragged holds the pointer until it is let go.
  useEffect(() => {
    if (draggingOut) setListOpen(false);
  }, [draggingOut]);

  const linkProps = (
    nav: Pick<WorldNavigation, "getLinkProps">,
    entry: IWorldEntry,
  ) =>
    nav.getLinkProps({
      type: "entry",
      categoryId: entry.categoryId,
      entryId: entry.id,
    });
  const shown = draggingOut
    ? items.filter((item) => item !== draggedItem)
    : items;
  const [first] = shown;
  const labelFor = (list: SpotItem[]) =>
    getWorldMapSpotLabel(
      t,
      list.flatMap((item) => (item.entry ? [item.entry] : [])),
      list.flatMap((item) => (item.icon ? [item.icon] : [])),
    );
  const label = labelFor(items);
  const iconSize = getPinIconSize(scale);
  const dot = iconSize < MIN_ICON;
  const size = dot ? DOT : iconSize;

  const markerFor = (list: SpotItem[]): ReactNode => (
    <>
      <Box
        position="relative"
        display="flex"
        alignItems="center"
        justifyContent="center"
        borderRadius="full"
        color="white"
        boxShadow="0 1px 3px rgba(0, 0, 0, 0.6)"
        boxSizing="border-box"
        data-selected={selected ? "" : undefined}
        {...(dot
          ? { bg: selected ? "accent.solid" : "white" }
          : {
              bg: "bg.surface",
              borderWidth: selected ? "2px" : "1px",
              borderColor: selected ? "accent.solid" : "border.default",
              css: discFill,
            })}
        style={{
          width: size,
          height: size,
          padding:
            dot || list[0].entry?.imageFilename
              ? 0
              : `${size * TILE_PADDING}px`,
        }}
      >
        {!dot &&
          (list[0].entry ? (
            // A generated planet is drawn as large as a picture would be,
            // its ring or flares reaching past the pin.
            <WorldMapPinIcon entry={list[0].entry} spill />
          ) : (
            list[0].icon && (
              <WorldCategoryIcon icon={list[0].icon.icon} size="small" />
            )
          ))}
        {list.length > 1 && !dot && (
          <Box
            data-pin-count
            position="absolute"
            right="-6px"
            top="-4px"
            minWidth="16px"
            height="16px"
            paddingInline="1"
            borderRadius="full"
            bg="gray.900"
            borderWidth="1px"
            borderColor="gray.400"
            fontSize="10px"
            fontWeight="bold"
            lineHeight="14px"
            textAlign="center"
          >
            {list.length}
          </Box>
        )}
      </Box>
      {showLabel && list.length === 1 && (
        <Text
          as="span"
          variant="caption"
          weight="semibold"
          truncate
          css={markerLabelCss}
        >
          {list[0].name}
        </Text>
      )}
    </>
  );
  const placeAt = (point: Point, look: WorldMapMarkerLook) =>
    placeMarker(point, look, size, { passThrough, draggable: !!onDragStart });
  const movingWhole = !!dragging && !draggingOut;
  const style = movingWhole
    ? placeAt(dragging.screen, "lifted")
    : placeAt(screen, "rest");
  const ghost = movingWhole && (
    <Box aria-hidden="true" {...markerProps} style={placeAt(screen, "ghost")}>
      {markerFor(items)}
    </Box>
  );
  // Editors drag pins (`onDragStart`), so a pointer down on one may start a
  // drag; a click that never moved still opens it.
  const dragProps = onDragStart && {
    draggable: false,
    onDragStart: (event: DragEvent) => event.preventDefault(),
    onContextMenu: (event: MouseEvent) => {
      if ((event.nativeEvent as PointerEvent).pointerType !== "mouse")
        event.preventDefault();
    },
  };

  if (!navigation)
    return (
      <Box
        {...markerProps}
        style={style}
        role="img"
        aria-label={
          items.length > 1
            ? t("worlds.maps.spot.named", "{{summary}}: {{names, list}}", {
                summary: label,
                names: items.map((item) => item.name),
              })
            : label
        }
      >
        {markerFor(items)}
      </Box>
    );

  if (items.length === 1 && first.entry && !onSelect)
    return (
      <>
        {ghost}
        <Box
          as={LinkComponent}
          {...linkProps(navigation, first.entry)}
          {...dragProps}
          {...markerProps}
          onPointerDown={(event: ReactPointerEvent<HTMLElement>) =>
            onDragStart?.(event)
          }
          aria-label={first.name}
          style={style}
        >
          {markerFor(items)}
        </Box>
      </>
    );

  return (
    <>
      {ghost}
      <Box
        as="button"
        // Box's props are a div's, so a button's own go in by spread.
        {...{ type: "button" }}
        {...dragProps}
        {...markerProps}
        padding="0"
        aria-label={label}
        aria-haspopup={items.length > 1 ? "menu" : undefined}
        aria-expanded={items.length > 1 ? listOpen : undefined}
        aria-pressed={items.length === 1 && onSelect ? !!selected : undefined}
        onPointerDown={(event: ReactPointerEvent<HTMLElement>) =>
          onDragStart?.(event)
        }
        onClick={(event: MouseEvent<HTMLElement>) => {
          if (items.length > 1) {
            setMarker(event.currentTarget);
            setListOpen(true);
          } else if (first.entry) onSelect?.(first.entry);
        }}
        style={style}
      >
        {markerFor(shown)}
      </Box>
      {draggingOut && dragging && (
        <Box
          aria-hidden="true"
          {...markerProps}
          style={placeAt(dragging.screen, "lifted")}
        >
          {markerFor([draggedItem])}
        </Box>
      )}
      {items.length > 1 && (
        // Opened by a click rather than a menu trigger, which opens on
        // pointer down and so would open on every drag of the marker.
        <Menu open={listOpen} onOpenChange={setListOpen}>
          <MenuContent
            anchor={marker}
            finalFocus={() => marker}
            keepMounted={!!onDragStart}
          >
            {items.map((item) => {
              const { entry, icon } = item;
              const itemProps = {
                icon: entry ? (
                  <WorldMapPinIcon entry={entry} />
                ) : (
                  icon && <WorldCategoryIcon icon={icon.icon} size="small" />
                ),
                ...(onDragStart && {
                  ...dragProps,
                  // Dragging a row out of the list moves just that one.
                  onPointerDown: (event: ReactPointerEvent<HTMLElement>) =>
                    onDragStart(event, item.id),
                  style: {
                    touchAction: "none",
                    WebkitTouchCallout: "none",
                  } as CSSProperties,
                }),
              };
              // An icon opens to editors, and is listed, unavailable, for
              // anyone else.
              if (!entry)
                return (
                  <MenuItem
                    key={item.id}
                    {...itemProps}
                    aria-haspopup={onEditIcon ? "dialog" : undefined}
                    disabled={!onEditIcon}
                    onClick={() => icon && onEditIcon?.(icon)}
                  >
                    {item.name}
                  </MenuItem>
                );
              return onSelect ? (
                <MenuItem
                  key={entry.id}
                  {...itemProps}
                  onClick={() => onSelect(entry)}
                >
                  {entry.name}
                </MenuItem>
              ) : (
                <MenuLinkItem
                  key={entry.id}
                  {...itemProps}
                  render={<LinkComponent {...linkProps(navigation, entry)} />}
                >
                  {entry.name}
                </MenuLinkItem>
              );
            })}
          </MenuContent>
        </Menu>
      )}
    </>
  );
}
