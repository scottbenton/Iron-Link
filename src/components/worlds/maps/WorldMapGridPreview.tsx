import { useMemo } from "react";

import { Box } from "ui/primitives";

import {
  Cell,
  PaintableGrid,
  Point,
  WorldMapGrid,
  cellAt,
  cellCenter,
  cellCorners,
  cellKey,
  cellLine,
  cellsInBounds,
} from "lib/worldMap/grid";
import {
  WORLD_MAP_BACKGROUND,
  WORLD_MAP_PATH_COLOR,
  getTerrainColor,
} from "lib/worldMap/terrain";

import {
  PREVIEW_MAP_RIVER,
  PREVIEW_MAP_SHAPES,
  pathPoints,
  previewTerrainAt,
} from "./worldMapPreviewArt";

// The preview's window onto the map, in map units.
const VIEW = { minX: -100, minY: -46, maxX: 100, maxY: 46 };

// Cells are drawn a third of their size on a map, so the preview shows the
// shapes of the land rather than a few big cells.
const CELL_SCALE = 3;

function scaled(point: Point): Point {
  return { x: point.x * CELL_SCALE, y: point.y * CELL_SCALE };
}

function points(corners: Point[]): string {
  return corners.map((corner) => `${corner.x},${corner.y}`).join(" ");
}

interface PaintedCell {
  cell: Cell;
  terrain: string;
}

// A road from a harbour on the coast that forks: north between the woods,
// and east under the mountains. Both stay on land.
const PREVIEW_ROADS: Point[][] = [
  [
    { x: -40, y: 2 },
    { x: -4, y: 2 },
    { x: -4, y: -30 },
  ],
  [
    { x: -4, y: 2 },
    { x: 24, y: 10 },
    { x: 60, y: 14 },
    { x: 96, y: 4 },
  ],
];

// The cells a road passes through. A road drawn on squares turns only at
// their sides, as one drawn by hand does, so a diagonal becomes steps.
function roadCells(grid: PaintableGrid, road: Point[]): Cell[] {
  const ends = road.map((point) => cellAt(grid, scaled(point)));
  const line = ends
    .slice(1)
    .flatMap((cell, i) => cellLine(grid, ends[i], cell).slice(i > 0 ? 1 : 0));
  if (grid !== "square") return line;
  return line.flatMap((cell, i) => {
    const previous = line[i - 1];
    if (!previous || previous.x === cell.x || previous.y === cell.y)
      return [cell];
    return [{ x: cell.x, y: previous.y }, cell];
  });
}

// The preview map painted onto a grid: each cell takes the terrain at its
// centre, and the river becomes a line of water cells so it stays unbroken.
function paintPreviewMap(grid: PaintableGrid): PaintedCell[] {
  const riverPoints = pathPoints(PREVIEW_MAP_RIVER).map((point) =>
    cellAt(grid, scaled(point)),
  );
  const riverCells = new Set(
    riverPoints
      .slice(1)
      .flatMap((cell, i) => cellLine(grid, riverPoints[i], cell))
      .map(cellKey),
  );
  const bounds = {
    minX: VIEW.minX * CELL_SCALE,
    minY: VIEW.minY * CELL_SCALE,
    maxX: VIEW.maxX * CELL_SCALE,
    maxY: VIEW.maxY * CELL_SCALE,
  };
  return cellsInBounds(grid, bounds).map((cell) => {
    const center = cellCenter(grid, cell);
    return {
      cell,
      terrain: riverCells.has(cellKey(cell))
        ? "water"
        : previewTerrainAt({
            x: center.x / CELL_SCALE,
            y: center.y / CELL_SCALE,
          }),
    };
  });
}

// A small drawing of a grid for the grid picker. A map without a grid is an
// image with places on it.
export function WorldMapGridPreview(props: { grid: WorldMapGrid }) {
  const { grid } = props;
  const painted = useMemo(
    () => (grid === "none" ? [] : paintPreviewMap(grid)),
    [grid],
  );
  return (
    <Box marginTop="3" borderRadius="md" overflow="hidden">
      <svg
        aria-hidden
        viewBox={`${VIEW.minX} ${VIEW.minY} ${VIEW.maxX - VIEW.minX} ${VIEW.maxY - VIEW.minY}`}
        preserveAspectRatio="xMidYMid slice"
        width="100%"
        height="88"
        style={{ display: "block" }}
      >
        {/* The map's own colour, the same in light and dark. */}
        <rect
          x={VIEW.minX}
          y={VIEW.minY}
          width={VIEW.maxX - VIEW.minX}
          height={VIEW.maxY - VIEW.minY}
          fill={WORLD_MAP_BACKGROUND}
        />
        {grid === "none" ? (
          <NoGridPreview />
        ) : (
          <g transform={`scale(${1 / CELL_SCALE})`}>
            {painted.map(({ cell, terrain }) => (
              <polygon
                key={cellKey(cell)}
                points={points(cellCorners(grid, cell))}
                fill={getTerrainColor(terrain)}
                stroke="rgba(0, 0, 0, 0.35)"
                strokeWidth={1}
              />
            ))}
            {PREVIEW_ROADS.map((road) => (
              <polyline
                key={road.map((point) => `${point.x},${point.y}`).join(" ")}
                points={points(
                  roadCells(grid, road).map((cell) => cellCenter(grid, cell)),
                )}
                fill="none"
                stroke={WORLD_MAP_PATH_COLOR}
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>
        )}
      </svg>
    </Box>
  );
}

// The preview map drawn whole, for a map without a grid. It fills the whole
// window, which crops its top and bottom when the card is wide, so
// everything that matters sits near the middle.
function NoGridPreview() {
  return (
    <>
      <rect
        x={VIEW.minX}
        y={VIEW.minY}
        width={VIEW.maxX - VIEW.minX}
        height={VIEW.maxY - VIEW.minY}
        fill={getTerrainColor("water")}
      />
      {PREVIEW_MAP_SHAPES.map((shape) =>
        shape.line ? (
          <path
            key={shape.d}
            d={shape.d}
            fill="none"
            stroke={shape.color ?? getTerrainColor(shape.terrain)}
            strokeWidth={2.2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : (
          <path
            key={shape.d}
            d={shape.d}
            fill={shape.color ?? getTerrainColor(shape.terrain)}
          />
        ),
      )}
    </>
  );
}
