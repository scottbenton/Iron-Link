import {
  DragEvent,
  MouseEvent,
  ReactNode,
  PointerEvent as ReactPointerEvent,
} from "react";
import { useTranslation } from "react-i18next";

import { Text } from "ui/components/Text";
import { Box } from "ui/primitives";

import { Point } from "lib/worldMap/grid";

import { IWorldMapIcon } from "services/worldMaps.service";

import { categoryIconName } from "../categories/categoryIcons";
import { WorldMapIconGlyph } from "./WorldMapIconGlyph";
import {
  DOT,
  MIN_ICON,
  WorldMapMarkerLook,
  getPinIconSize,
  markerLabelCss,
  markerProps,
  placeMarker,
} from "./worldMapMarkers";

// The glyph fills the marker. The icon sets its own size for its other uses,
// so this one has to win outright. A dark outline keeps it readable on any
// terrain or image without the disc a place's pin sits on; a generated planet
// drops its dark square to sit on the map the same way.
const glyphFill = {
  filter:
    "drop-shadow(0 0 1px rgba(0, 0, 0, 0.9)) drop-shadow(0 1px 2px rgba(0, 0, 0, 0.6))",
  "& > *": {
    width: "100% !important",
    height: "100% !important",
    minWidth: "0",
    background: "transparent",
  },
  "& svg": { width: "100%", height: "100%" },
  "& [data-generated-planet]": {
    background: "transparent !important",
    overflow: "visible !important",
  },
} as const;

export interface WorldMapIconMarkerProps {
  icon: IWorldMapIcon;
  screen: Point;
  /** The map's zoom, which sizes the icon. */
  scale: number;
  showLabel: boolean;
  /** Editors open the icon to change or remove it. */
  onEdit?: (icon: IWorldMapIcon) => void;
  onDragStart?: (event: ReactPointerEvent<HTMLElement>) => void;
  /** Where the icon is while it is dragged. */
  dragging?: { screen: Point } | null;
  /** Pointers go through to the map, for the tools that work under it. */
  passThrough?: boolean;
  /** Without `onEdit`, a Tab stop that reads the icon's name. */
  focusable?: boolean;
}

// An icon placed straight on a map: a bare glyph in its colour, with its
// label under it once the map is zoomed in far enough. Unlike a pin it opens
// no entry; editors open it to change it, and drag it to move it.
export function WorldMapIconMarker(props: WorldMapIconMarkerProps) {
  const {
    icon,
    screen,
    scale,
    showLabel,
    onEdit,
    onDragStart,
    dragging,
    passThrough,
    focusable,
  } = props;
  const { t } = useTranslation();
  const name = icon.label ?? categoryIconName(icon.icon.key);
  const iconSize = getPinIconSize(scale);
  const dot = iconSize < MIN_ICON;
  const size = dot ? DOT : iconSize;
  const placeAt = (point: Point, look: WorldMapMarkerLook) =>
    placeMarker(point, look, size, { passThrough, draggable: !!onDragStart });

  const glyph: ReactNode = (
    <>
      {dot ? (
        <Box
          borderRadius="full"
          bg="white"
          boxShadow="0 1px 3px rgba(0, 0, 0, 0.6)"
          style={{ width: size, height: size }}
        />
      ) : (
        <Box
          display="flex"
          css={glyphFill}
          style={{ width: size, height: size }}
        >
          <WorldMapIconGlyph icon={icon.icon} size={size} spill />
        </Box>
      )}
      {showLabel && icon.label && (
        <Text
          as="span"
          variant="caption"
          weight="semibold"
          truncate
          css={markerLabelCss}
        >
          {icon.label}
        </Text>
      )}
    </>
  );

  if (!onEdit)
    return (
      <Box
        {...markerProps}
        style={placeAt(screen, "rest")}
        role="img"
        aria-label={name}
        tabIndex={focusable ? 0 : undefined}
      >
        {glyph}
      </Box>
    );

  return (
    <>
      {dragging && (
        <Box
          aria-hidden="true"
          {...markerProps}
          style={placeAt(screen, "ghost")}
        >
          {glyph}
        </Box>
      )}
      <Box
        as="button"
        // Box's props are a div's, so a button's own go in by spread.
        {...{ type: "button" }}
        {...(onDragStart && {
          draggable: false,
          onDragStart: (event: DragEvent) => event.preventDefault(),
          onContextMenu: (event: MouseEvent) => {
            if ((event.nativeEvent as PointerEvent).pointerType !== "mouse")
              event.preventDefault();
          },
        })}
        {...markerProps}
        padding="0"
        aria-label={t("worlds.maps.icons.edit-named", "Edit icon {{name}}", {
          name,
        })}
        aria-haspopup="dialog"
        onPointerDown={(event: ReactPointerEvent<HTMLElement>) =>
          onDragStart?.(event)
        }
        onClick={() => onEdit(icon)}
        style={
          dragging
            ? placeAt(dragging.screen, "lifted")
            : placeAt(screen, "rest")
        }
      >
        {glyph}
      </Box>
    </>
  );
}
