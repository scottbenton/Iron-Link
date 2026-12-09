/**
 * Pointy hexes in rows, every other row set half a cell to the right: the
 * grid the app's maps draw by default. A cell is its column and row.
 */
export interface HexCell {
  col: number;
  row: number;
}

interface MapPoint {
  x: number;
  y: number;
}

/** A cell's radius, corner to centre, in map units. */
export const HEX_RADIUS = 10;

const HEX_WIDTH = Math.sqrt(3) * HEX_RADIUS;
const ROW_HEIGHT = 1.5 * HEX_RADIUS;

export function hexCenter(cell: HexCell): MapPoint {
  return {
    x: HEX_WIDTH * (cell.col + (cell.row % 2 === 0 ? 0 : 0.5)),
    y: ROW_HEIGHT * cell.row,
  };
}

/** A cell's outline as an SVG path, closed. */
export function hexPath(cell: HexCell): string {
  const { x, y } = hexCenter(cell);
  const corners = Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 180) * (60 * i - 30);
    const cornerX = x + HEX_RADIUS * Math.cos(angle);
    const cornerY = y + HEX_RADIUS * Math.sin(angle);
    return `${cornerX.toFixed(2)} ${cornerY.toFixed(2)}`;
  });
  return `M${corners.join("L")}Z`;
}

interface Cube {
  q: number;
  r: number;
  s: number;
}

function toCube(cell: HexCell): Cube {
  const q = cell.col - (cell.row - (cell.row & 1)) / 2;
  return { q, r: cell.row, s: -q - cell.row };
}

function fromCube(cube: Cube): HexCell {
  return { col: cube.q + (cube.r - (cube.r & 1)) / 2, row: cube.r };
}

function roundCube(cube: Cube): Cube {
  let q = Math.round(cube.q);
  let r = Math.round(cube.r);
  const s = Math.round(cube.s);
  const dq = Math.abs(q - cube.q);
  const dr = Math.abs(r - cube.r);
  const ds = Math.abs(s - cube.s);
  if (dq > dr && dq > ds) q = -r - s;
  else if (dr > ds) r = -q - s;
  return { q, r, s: -q - r };
}

/** The cells on a straight line from one cell to another, both included. */
function hexLine(from: HexCell, to: HexCell): HexCell[] {
  const a = toCube(from);
  const b = toCube(to);
  const steps = Math.max(
    Math.abs(a.q - b.q),
    Math.abs(a.r - b.r),
    Math.abs(a.s - b.s),
  );
  if (steps === 0) return [from];
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    // Nudged off the cell edges, so a line along one picks a side.
    return fromCube(
      roundCube({
        q: a.q + (b.q - a.q) * t + 1e-6,
        r: a.r + (b.r - a.r) * t + 1e-6,
        s: a.s + (b.s - a.s) * t - 2e-6,
      }),
    );
  });
}

/** A line through each cell in turn, without repeating the corners. */
export function hexRoute(waypoints: HexCell[]): HexCell[] {
  return waypoints
    .slice(1)
    .flatMap((cell, i) => hexLine(waypoints[i], cell).slice(i > 0 ? 1 : 0));
}

export const cellKey = (cell: HexCell) => `${cell.col},${cell.row}`;
