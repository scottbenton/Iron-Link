import { CSSProperties } from "react";

import { Point, SQUARE_SIZE } from "lib/worldMap/grid";

// Pins and icons share their size, placement and target. Each is drawn about
// this much of a cell across so it sits in its cell and scales with the map.
// Maps without a grid size it as if it sat in a cell of the default size.
const CELL_FILL = 0.7;
const MAX_ICON = 64;
// Below this an icon would be unreadable, so the marker is a dot.
export const MIN_ICON = 14;
export const DOT = 8;

export function getPinIconSize(scale: number): number {
  return Math.min(MAX_ICON, SQUARE_SIZE * scale * CELL_FILL);
}

// A marker being carried is lifted: a little larger, and fully drawn, while a
// faded ghost stays where it was.
export type WorldMapMarkerLook = "rest" | "lifted" | "ghost";

// Where a marker of this size sits, with its glyph centred on the point.
export function placeMarker(
  point: Point,
  look: WorldMapMarkerLook,
  size: number,
  options: { passThrough?: boolean; draggable?: boolean },
): CSSProperties {
  const { passThrough, draggable } = options;
  return {
    "--pin-size": `${size}px`,
    left: point.x,
    top: point.y,
    transform: `translate(-50%, -${size / 2}px)${look === "lifted" ? " scale(1.2)" : ""}`,
    transformOrigin: `50% ${size / 2}px`,
    opacity: look === "ghost" ? 0.35 : undefined,
    pointerEvents: look === "ghost" || passThrough ? "none" : undefined,
    zIndex: look === "lifted" ? 1 : undefined,
    cursor: draggable ? (look === "lifted" ? "grabbing" : "grab") : undefined,
  } as CSSProperties;
}

// A marker's name under it, readable over any terrain or image.
export const markerLabelCss = {
  marginTop: "2px",
  paddingInline: "1",
  maxWidth: "140px",
  color: "white",
  textShadow: "0 0 3px black, 0 0 3px black",
} as const;

// What every marker shares: placed by its centre, a column of glyph and name,
// and at least a 44px target around the glyph for fingers. The glyph's size
// comes in as `--pin-size`. A marker is a link or a button, so it drops the
// browser's own link underline and button fill, border and font.
export const markerProps = {
  position: "absolute",
  color: "inherit",
  textDecoration: "none",
  background: "none",
  borderWidth: "0",
  font: "inherit",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  borderRadius: "sm",
  touchAction: "none",
  _focusVisible: { outline: "2px solid", outlineColor: "accent.solid" },
  css: {
    // A long press lifts the marker rather than opening the browser's menu.
    WebkitTouchCallout: "none",
    "&::before": {
      content: '""',
      position: "absolute",
      top: "calc((var(--pin-size) - 44px) / 2)",
      left: "50%",
      width: "44px",
      height: "44px",
      transform: "translateX(-50%)",
    },
  },
} as const;
