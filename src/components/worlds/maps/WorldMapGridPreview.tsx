import { useId, useMemo } from "react";

import { Box } from "ui/primitives";

import {
  Cell,
  PaintableGrid,
  WorldMapGrid,
  cellAt,
  cellCenter,
  cellCorners,
  cellLine,
  cellsInBounds,
} from "lib/worldMap/grid";
import {
  WORLD_MAP_BACKGROUND,
  WORLD_MAP_PATH_COLOR,
  getTerrainColor,
} from "lib/worldMap/terrain";

// The preview's window onto the map, in map units.
const VIEW = { minX: -100, minY: -46, maxX: 100, maxY: 46 };

// A few painted cells and a path, so each grid shows how its maps look.
function paintedTerrain(grid: PaintableGrid, cell: Cell): string {
  const { x, y } = cellCenter(grid, cell);
  if (y > 20 && x < 10) return "water";
  if (x > 40) return "treeCover";
  if (x + y < -40) return "rock";
  return "grass";
}

function points(corners: { x: number; y: number }[]): string {
  return corners.map((corner) => `${corner.x},${corner.y}`).join(" ");
}

// A small drawing of a grid for the grid picker. A map without a grid is an
// image with pins on it.
export function WorldMapGridPreview(props: { grid: WorldMapGrid }) {
  const { grid } = props;
  const cells = useMemo(
    () => (grid === "none" ? [] : cellsInBounds(grid, VIEW)),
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
          <>
            {cells.map((cell) => {
              const terrain = paintedTerrain(grid, cell);
              return (
                <polygon
                  key={`${cell.x},${cell.y}`}
                  points={points(cellCorners(grid, cell))}
                  fill={getTerrainColor(terrain)}
                  stroke="rgba(0, 0, 0, 0.35)"
                  strokeWidth={1}
                />
              );
            })}
            <polyline
              points={points(
                cellLine(
                  grid,
                  cellAt(grid, { x: -90, y: -14 }),
                  cellAt(grid, { x: 90, y: 12 }),
                ).map((cell) => cellCenter(grid, cell)),
              )}
              fill="none"
              stroke={WORLD_MAP_PATH_COLOR}
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </svg>
    </Box>
  );
}

// A landscape picture for a map without a grid: sky, two ranges of hills and
// a pin. It fills the whole window, which crops its top and bottom when the
// card is wide, so everything that matters sits near the middle.
function NoGridPreview() {
  const skyId = useId();
  return (
    <>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f8fd0" />
          <stop offset="1" stopColor="#b3dbf2" />
        </linearGradient>
      </defs>
      <rect
        x={VIEW.minX}
        y={VIEW.minY}
        width={VIEW.maxX - VIEW.minX}
        height={VIEW.maxY - VIEW.minY}
        fill={`url(#${skyId})`}
      />
      <circle cx={46} cy={-16} r={6} fill="#fdf1c4" />
      {/* The far range, hazy blue, with snow on its two tallest peaks. */}
      <path
        d="M-100 4 L-64 -12 L-46 -2 L-20 -22 L4 -4 L32 -12 L54 0 L78 -18 L100 -4 L100 46 L-100 46 Z"
        fill="#8ea8c3"
      />
      <path
        d="M-27.8 -16 L-20 -22 L-12 -16 L-15 -14 L-19 -17 L-23 -14 Z M71.3 -13 L78 -18 L85.9 -13 L83 -11 L79 -14 L75 -11 Z"
        fill="#f1f5f9"
      />
      {/* The near range overlaps it, and rolling hills overlap both. */}
      <path
        d="M-100 10 L-72 -6 L-50 6 L-30 -4 L-4 14 L24 -6 L50 10 L72 0 L100 14 L100 46 L-100 46 Z"
        fill="#5a7d62"
      />
      <path
        d="M-100 26 C-72 16 -44 18 -20 26 C2 33 30 16 58 18 C78 20 92 26 100 28 L100 46 L-100 46 Z"
        fill="#7ea45f"
      />
      <g transform="translate(30 1) scale(1.2)">
        <path
          d="M0 14 C-8 4 -10 -1 -10 -5 A10 10 0 0 1 10 -5 C10 -1 8 4 0 14 Z"
          fill="#d84a3a"
          stroke="#fff"
          strokeWidth={1.5}
        />
        <circle cx={0} cy={-5} r={3.5} fill="#fff" />
      </g>
    </>
  );
}
