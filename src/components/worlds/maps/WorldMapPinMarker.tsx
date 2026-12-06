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
  "& .world-entry-image": { borderRadius: "full" },
} as const;

export interface WorldMapPinMarkerProps {
  entries: IWorldEntry[];
  screen: Point;
  /** The map's zoom, which sizes the pin. */
  scale: number;
  showLabel: boolean;
  /** Without navigation (the second screen) the marker is only a picture. */
  navigation?: Pick<WorldNavigation, "getLinkProps">;
  onSelect?: (entry: IWorldEntry) => void;
  /** Without an entry id the whole marker is being dragged. */
  onDragStart?: (
    event: ReactPointerEvent<HTMLElement>,
    entryId?: string,
  ) => void;
  /**
   * The id being dragged (an entry's, or anything else for the whole
   * marker) and where it is.
   */
  dragging?: { id: string; screen: Point } | null;
  selected?: boolean;
  /**
   * Pointers go through to the map, so a brush or path stroke can start on
   * a place and run through it.
   */
  passThrough?: boolean;
}

// Entries pinned to one spot on the map. A single pin opens its entry; a
// spot holding several lists them first, and shows the first one's icon with
// a count. Names show once the map is zoomed in far enough to fit them. With
// the pin tool in hand, choosing a pin selects it instead (`onSelect`),
// dragging the marker moves every place on the spot, and dragging a place out
// of the list moves just that one.
export function WorldMapPinMarker(props: WorldMapPinMarkerProps) {
  const {
    entries,
    screen,
    scale,
    showLabel,
    navigation,
    onSelect,
    onDragStart,
    dragging,
    selected,
    passThrough,
  } = props;
  const { t } = useTranslation();
  const [listOpen, setListOpen] = useState(false);
  // The marker the list opened from, to place it against and return focus to.
  const [marker, setMarker] = useState<HTMLElement | null>(null);
  const draggedEntry = entries.find((entry) => entry.id === dragging?.id);
  const draggingOut = !!draggedEntry && entries.length > 1;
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
    ? entries.filter((entry) => entry !== draggedEntry)
    : entries;
  const [first] = shown;
  const labelFor = (list: IWorldEntry[]) =>
    list.length === 1
      ? list[0].name
      : t("worlds.maps.pin-group", "{{count}} places", {
          count: list.length,
        });
  const label = labelFor(entries);
  const iconSize = getPinIconSize(scale);
  const dot = iconSize < MIN_ICON;
  const size = dot ? DOT : iconSize;

  const markerFor = (list: IWorldEntry[]): ReactNode => (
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
            dot || list[0].imageFilename ? 0 : `${size * TILE_PADDING}px`,
        }}
      >
        {!dot && <WorldMapPinIcon entry={list[0]} />}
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
      {showLabel && (
        <Text
          as="span"
          variant="caption"
          weight="semibold"
          truncate
          css={markerLabelCss}
        >
          {labelFor(list)}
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
      {markerFor(entries)}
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
      <Box {...markerProps} style={style} role="img" aria-label={label}>
        {markerFor(entries)}
      </Box>
    );

  if (entries.length === 1 && !onSelect)
    return (
      <>
        {ghost}
        <Box
          as={LinkComponent}
          {...linkProps(navigation, first)}
          {...dragProps}
          {...markerProps}
          onPointerDown={(event: ReactPointerEvent<HTMLElement>) =>
            onDragStart?.(event)
          }
          aria-label={first.name}
          style={style}
        >
          {markerFor(entries)}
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
        aria-haspopup={entries.length > 1 ? "menu" : undefined}
        aria-expanded={entries.length > 1 ? listOpen : undefined}
        aria-pressed={entries.length === 1 && onSelect ? !!selected : undefined}
        onPointerDown={(event: ReactPointerEvent<HTMLElement>) =>
          onDragStart?.(event)
        }
        onClick={(event: MouseEvent<HTMLElement>) => {
          if (entries.length > 1) {
            setMarker(event.currentTarget);
            setListOpen(true);
          } else onSelect?.(first);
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
          {markerFor([draggedEntry])}
        </Box>
      )}
      {entries.length > 1 && (
        // Opened by a click rather than a menu trigger, which opens on
        // pointer down and so would open on every drag of the marker.
        <Menu open={listOpen} onOpenChange={setListOpen}>
          <MenuContent
            anchor={marker}
            finalFocus={() => marker}
            keepMounted={!!onDragStart}
          >
            {entries.map((entry) => {
              const itemProps = {
                icon: <WorldMapPinIcon entry={entry} />,
                ...(onDragStart && {
                  ...dragProps,
                  // Dragging a row out of the list moves just that place.
                  onPointerDown: (event: ReactPointerEvent<HTMLElement>) =>
                    onDragStart(event, entry.id),
                  style: {
                    touchAction: "none",
                    WebkitTouchCallout: "none",
                  } as CSSProperties,
                }),
              };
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
