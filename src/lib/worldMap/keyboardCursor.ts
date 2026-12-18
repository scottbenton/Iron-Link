import { Camera, ViewSize, mapToScreen } from "./camera";
import {
  HEX_RADIUS,
  PaintableGrid,
  Point,
  SQUARE_SIZE,
  cellAt,
  cellCenter,
} from "./grid";

// A keyboard cursor over a map's grid. It is a point rather than a cell, so
// stepping up and down across pointy hexes zigzags between rows but keeps its
// column instead of drifting sideways; the highlighted cell is the one under
// the point.

// How far the cursor sits from a cell's centre, in map units, so a step that
// lands exactly on an edge always settles the same way.
const NUDGE = 0.5;

// The distance one arrow key moves the cursor across and down each grid.
function cursorStep(grid: PaintableGrid): Point {
  switch (grid) {
    case "hex_pointy":
      return { x: HEX_RADIUS * Math.sqrt(3), y: HEX_RADIUS * 1.5 };
    case "hex_flat":
      return { x: HEX_RADIUS * 1.5, y: HEX_RADIUS * Math.sqrt(3) };
    case "square":
      return { x: SQUARE_SIZE, y: SQUARE_SIZE };
  }
}

// The cursor on the cell under a point, such as the middle of the view.
export function placeMapCursor(grid: PaintableGrid, point: Point): Point {
  const center = cellCenter(grid, cellAt(grid, point));
  return { x: center.x + NUDGE, y: center.y + NUDGE };
}

// Where an arrow key moves the cursor, or undefined for any other key.
export function moveMapCursor(
  grid: PaintableGrid,
  cursor: Point,
  key: string,
): Point | undefined {
  const step = cursorStep(grid);
  switch (key) {
    case "ArrowLeft":
      return { x: cursor.x - step.x, y: cursor.y };
    case "ArrowRight":
      return { x: cursor.x + step.x, y: cursor.y };
    case "ArrowUp":
      return { x: cursor.x, y: cursor.y - step.y };
    case "ArrowDown":
      return { x: cursor.x, y: cursor.y + step.y };
    default:
      return undefined;
  }
}

// The camera moved just enough to keep a point at least `margin` pixels inside
// the view, so the cursor never walks off screen.
export function keepPointInView(
  camera: Camera,
  view: ViewSize,
  point: Point,
  margin: number,
): Camera {
  const screen = mapToScreen(camera, view, point);
  const inset = (size: number) => Math.min(margin, size / 2);
  const shift = (position: number, size: number) => {
    const edge = inset(size);
    if (position < edge) return position - edge;
    if (position > size - edge) return position - (size - edge);
    return 0;
  };
  const dx = shift(screen.x, view.width);
  const dy = shift(screen.y, view.height);
  if (!dx && !dy) return camera;
  return {
    ...camera,
    x: camera.x + dx / camera.scale,
    y: camera.y + dy / camera.scale,
  };
}
