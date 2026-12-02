import { useMemo } from "react";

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

// A top-down map for a map without a grid: a coast, forests, a river and
// mountains, in the terrain colours. It fills the whole window, which crops
// its top and bottom when the card is wide, so everything that matters sits
// near the middle.
function NoGridPreview() {
  return (
    <>
      <rect
        x={VIEW.minX}
        y={VIEW.minY}
        width={VIEW.maxX - VIEW.minX}
        height={VIEW.maxY - VIEW.minY}
        fill="#415c6b"
      />
      {/* The sea, darker at the far edge, with shallows along the coast and round the island. */}
      <path
        d="M -104 -49.9 L -98.1 -50.1 L -93.3 -49.8 L -88.3 -50 L -91.2 -43 L -93.4 -36.2 L -91.6 -31.5 L -87.2 -26.9 L -85.5 -21.6 L -89.4 -15.9 L -92.3 -10.5 L -92.3 -4.4 L -94 0.4 L -96.5 6 L -94.8 10.9 L -92.3 15.5 L -90 20.2 L -92 27.1 L -94.5 34.5 L -94 39.9 L -91.8 44.3 L -91.2 49.6 L -97.9 50.2 L -103.7 49.9 L -103.2 43.5 L -104.7 38.9 L -104.1 31.8 L -104.2 25.8 L -103.7 21.2 L -104.6 14.3 L -104.4 9.4 L -103.4 2.3 L -104.6 -2.4 L -105.1 -8.3 L -104.8 -15.1 L -104.1 -20.7 L -103.4 -26 L -103.7 -31.8 L -104.2 -37.7 L -104.6 -43.7 Z"
        fill="#3a5463"
      />
      <path
        d="M -57.2 -59.7 L -57.4 -52.3 L -58.8 -43.6 L -63.9 -36.9 L -67.4 -31.9 L -74.2 -26.5 L -76.6 -20.1 L -67.9 -15.2 L -58.7 -13.6 L -52.6 -5.9 L -52.1 0.4 L -49.4 8.3 L -60 13.2 L -66.2 17.3 L -66.3 23.6 L -67.2 29.4 L -62.6 37.8 L -66.8 44.1 L -69.7 51.9 L -70.6 60 L 120 60 L 120 -60 Z"
        fill="#4e6c7b"
      />
      <path
        d="M -90.5 -1.5 L -88.5 -4.8 L -84.4 -7.8 L -81.1 -10.6 L -77.3 -9.2 L -73.4 -10 L -69.9 -9.1 L -67 -6.1 L -62.9 -2.8 L -60.5 0.5 L -61.7 4.6 L -63.4 8.2 L -64.2 12.3 L -68 14.9 L -72.3 15.6 L -75.8 17.7 L -79.2 15.7 L -83 15.1 L -86.6 14.2 L -89.8 11.2 L -92.5 9.2 L -94.4 6.6 L -92.2 2.6 Z"
        fill="#4e6c7b"
      />
      {/* The coast: a sand beach under the grass, and a small island. */}
      <path
        d="M -51.9 -59.2 L -51.9 -55.9 L -50.9 -52 L -50.8 -47 L -50.7 -43.5 L -53.7 -40.1 L -57.4 -36.7 L -60 -33.9 L -61.3 -31.7 L -64.1 -28.9 L -65.5 -26.2 L -68.3 -23.9 L -67.5 -20.3 L -65.5 -17.2 L -60.8 -15.1 L -58.4 -15.3 L -54.2 -13.7 L -52.5 -9.6 L -48 -5.5 L -44.2 -3.4 L -42.8 0.5 L -44.3 3.5 L -45 8.3 L -48.4 11.4 L -51.7 12.6 L -54.4 15.6 L -58.6 16.9 L -59.8 20.5 L -60.3 24.1 L -62.5 26 L -58.5 29.4 L -57.8 34.4 L -58.5 37.6 L -61.2 40 L -61.2 44.1 L -63.7 48.6 L -63.3 52.4 L -65.6 54.9 L -66 59.7 L 120 60 L 120 -60 Z"
        fill="#caa967"
      />
      <path
        d="M -49.6 -59.7 L -50.4 -56.1 L -48.8 -52.3 L -48.8 -47.6 L -48.4 -43.6 L -49.7 -40.6 L -52.5 -36.9 L -55.2 -34.4 L -57.6 -31.9 L -60.5 -29.3 L -63.1 -26.5 L -65.6 -24 L -65.2 -20.1 L -63.3 -17.3 L -59.2 -15.2 L -55.7 -15.7 L -51.8 -13.6 L -50 -9.7 L -45.7 -5.9 L -42 -3.7 L -39.4 0.4 L -39 3.8 L -38.2 8.3 L -41.9 10.9 L -46.3 13.2 L -49.8 15.3 L -54.9 17.3 L -56.3 20.3 L -57.9 23.6 L -60.4 25.8 L -56.7 29.4 L -55.3 33.9 L -56 37.8 L -59 40.2 L -59.6 44.1 L -61.2 48.1 L -60.9 51.9 L -63.8 55.3 L -64 60 L 120 60 L 120 -60 Z"
        fill="#576e3b"
      />
      <path
        d="M -86.4 0.5 L -83.4 -1.7 L -81.6 -3.8 L -79.9 -6 L -75.5 -5.8 L -72.2 -5 L -70 -2.5 L -67.2 -1.1 L -65.3 1.3 L -66.4 5.9 L -68.1 9.5 L -71.4 11.6 L -75.8 13.4 L -80 11.6 L -83.4 10.6 L -86.9 8.2 L -89 5.5 L -87.3 3.1 Z"
        fill="#caa967"
      />
      <path
        d="M -82.8 1.4 L -80.5 0.9 L -78.7 -2.9 L -73.4 -1.8 L -71.8 0.2 L -69.1 2.2 L -69.8 4.9 L -71 7.3 L -73.3 9.1 L -75.8 9.9 L -78.4 8.7 L -81.1 8.2 L -84.5 4.6 Z"
        fill="#576e3b"
      />
      {/* Forests, large and small. */}
      <path
        d="M -38 -22.1 L -34.3 -23.8 L -32.9 -26.6 L -30.4 -29.1 L -25.9 -27.3 L -21.9 -28.1 L -18.3 -26.9 L -13.9 -29.6 L -9.7 -30.5 L -7.6 -28 L -5.5 -24.8 L -4.2 -21.9 L -7.1 -19.7 L -10.4 -16 L -8.3 -13.4 L -8 -10.1 L -11.2 -9.1 L -14.5 -7.8 L -18.3 -7.9 L -21.1 -10.6 L -23.6 -12.9 L -27.5 -11.6 L -31 -12.4 L -33.6 -11.2 L -36.2 -14.2 L -40.3 -15.5 L -39.8 -19.6 Z"
        fill="#3d532d"
      />
      <path
        d="M -6.3 -49.8 L -5.6 -46.1 L -7.2 -41.6 L -7.7 -38.4 L -5.7 -35.1 L -2.4 -33.5 L 0.2 -29.6 L 0.1 -25.3 L -2 -21.7 L 1.2 -20.2 L 4.8 -20.5 L 7.6 -18.5 L 11.1 -21 L 14.1 -24.4 L 16.8 -23.5 L 19 -20.1 L 22.4 -20.4 L 24.3 -22.5 L 25.3 -26.4 L 25.8 -30 L 24.5 -32.6 L 22.2 -34.8 L 22.2 -37.6 L 23.3 -40.8 L 24.9 -44.3 L 25.6 -47.2 L 28 -50.5 L 24.3 -50.8 L 21 -50.9 L 17.7 -49.8 L 14.3 -50 L 10.6 -50.8 L 7.8 -51.1 L 4 -50.7 L 0.5 -49.8 L -2.9 -51 Z"
        fill="#3d532d"
      />
      <path
        d="M 0.2 23.3 L 2.7 20.3 L 4.7 17.4 L 7.8 16 L 11 16.5 L 14.7 18.3 L 17.7 19.5 L 22 17 L 26.2 16.1 L 29.1 16.5 L 32.3 17.9 L 35 18.9 L 38.5 18.5 L 36.4 22.4 L 35.7 25.9 L 38.9 27.2 L 41.9 29.1 L 43.7 32.4 L 41.3 34.7 L 38.2 37.5 L 36.5 40.1 L 38.5 43.2 L 38.1 47 L 39.5 50.4 L 36.9 50.1 L 33.5 50 L 29.8 51.1 L 26.1 50.2 L 23.1 49.7 L 19.8 50.6 L 16.2 49.8 L 13.1 49.4 L 9.7 51.3 L 6.4 51.2 L 3 49.3 L 0.5 49 L -3.7 49.5 L 0.9 47.9 L 0.6 45.9 L 1.9 42.5 L 4.5 39.7 L 2.9 36.6 L 0.2 34.6 L -1.5 32.3 L -2.3 28.7 L 0.8 25.9 Z"
        fill="#3d532d"
      />
      <path
        d="M 57.7 22.5 L 60.2 20.5 L 63.5 20.1 L 66 17.8 L 70.2 19.3 L 74.3 21 L 78.2 20.6 L 80.6 17.6 L 83.6 17.4 L 87 20.4 L 89.9 22.8 L 86.8 25.5 L 84.1 28.1 L 87.4 30.3 L 88.3 34.1 L 92.4 36.4 L 91.7 39.6 L 89.3 42.9 L 88.4 47 L 86 49.6 L 82.7 49.5 L 78.5 49.7 L 75 50.1 L 71.4 50.4 L 67.2 49.1 L 64.1 51 L 60.3 50.1 L 60.3 46.1 L 61.4 42.9 L 62.7 39.1 L 64.2 36.5 L 61.5 34 L 59.2 31 L 55.9 29.9 L 57.8 27.1 Z"
        fill="#3d532d"
      />
      <path
        d="M -52.4 35.6 L -49.3 33.3 L -46.9 30.2 L -43.7 27.6 L -40.4 29.8 L -36.4 30.8 L -33 30 L -31.2 27.6 L -28.1 27.2 L -25.8 29.5 L -25.4 33.2 L -23.6 36.5 L -27.2 39.4 L -29.7 41.8 L -28.5 44.4 L -28.1 48.1 L -26.3 49.9 L -29.2 50.4 L -32.6 50.3 L -35.8 49.8 L -39.6 49.9 L -42.9 49.8 L -45.7 49.3 L -49.6 50.6 L -52.3 50 L -56 50.1 L -54.5 46.2 L -55 42.4 L -52.3 39.7 Z"
        fill="#3d532d"
      />
      <path
        d="M 81.6 -50.4 L 80.3 -46.7 L 80.4 -43.7 L 79.6 -39.7 L 83.1 -39.2 L 84.8 -36.8 L 88 -35.7 L 89.7 -33.6 L 90.4 -30.2 L 92 -28 L 96.3 -28.2 L 100.4 -29.6 L 104.3 -29.8 L 104.8 -33.6 L 105 -36.9 L 104.4 -40.4 L 104.5 -43.4 L 103.8 -46.9 L 103.9 -50.4 L 100.1 -51.3 L 96.8 -49.1 L 93.3 -49.8 L 89.5 -51.2 L 86.1 -49.5 Z"
        fill="#3d532d"
      />
      <path
        d="M -2.8 -11.4 L 0.4 -10.7 L 0.1 -8.8 L 0.9 -6.3 L -3.1 -7.4 L -4.1 -9.2 Z"
        fill="#3d532d"
      />
      <path
        d="M 1.4 -12.7 L 1.8 -14.3 L 3.6 -14.6 L 4.6 -13.3 L 4.1 -11.5 L 2.2 -11.3 Z"
        fill="#3d532d"
      />
      <path
        d="M -41.3 19 L -39.1 19 L -37.7 20.4 L -38.5 22.4 L -40.5 23.7 L -42.6 21.4 Z"
        fill="#3d532d"
      />
      <path
        d="M -35.5 23.1 L -33.9 21.9 L -32.4 23.3 L -32.9 24.9 L -34.1 26 L -35.7 24.8 Z"
        fill="#3d532d"
      />
      <path
        d="M 90.8 6.5 L 92.7 6.1 L 94.7 7.6 L 93.5 10.2 L 91.3 10.2 L 90.2 8.4 Z"
        fill="#3d532d"
      />
      {/* A dirt plain under the mountains, and a river running from them to a lake. */}
      <path
        d="M 47 20.1 L 48.9 19.7 L 49.6 21.7 L 49.5 23.3 L 47.3 23.9 L 45.4 22.4 Z"
        fill="#3d532d"
      />
      <path
        d="M 28.3 -4.2 L 29.3 -7.6 L 30 -11.3 L 32.3 -14.2 L 36.1 -17 L 39.7 -19.7 L 43 -22.2 L 46.1 -24.1 L 50 -25.8 L 53.8 -25 L 57.7 -24.9 L 62 -23.6 L 66.4 -24.8 L 69.5 -26.1 L 74.2 -27.2 L 78.1 -24.7 L 81 -21.8 L 86.2 -20.2 L 88.4 -16.8 L 89.9 -13.4 L 91.8 -10.1 L 89.8 -6.3 L 87.8 -2.2 L 84.7 0.4 L 80.9 2.1 L 78.2 3.9 L 73.6 4.5 L 70.3 4.2 L 66.1 3.2 L 63 4.7 L 59 6.3 L 55.7 7.8 L 52.1 7.8 L 47.9 6.9 L 44.3 4.9 L 40.6 5 L 37.1 5 L 33.9 5.9 L 31.2 3.2 L 30.4 0.8 Z"
        fill="#533f28"
      />
      <path
        d="M 48 -1 L 45 3 L 38 7 L 31 5 L 24 10 L 15 8 L 8 13 L 0 10 L -8 13 L -26 14 L -31 11 L -35 13 L -40 9 L -45.5 9.5"
        fill="none"
        stroke="#415c6b"
        strokeWidth="2.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* The mountains: rock, a shaded face, ridges and snowy peaks. */}
      <path
        d="M -27.8 13.1 L -24.8 11 L -22.2 8.9 L -18.2 9.7 L -14.2 9.9 L -10 7.1 L -6.8 9.3 L -4.2 11.1 L -5.2 13.7 L -6.1 16 L -10.2 18.1 L -12.2 20.2 L -13.9 22.2 L -17.6 20.6 L -21.9 19.9 L -24.2 16.9 L -25.9 14.8 Z"
        fill="#415c6b"
      />
      <path
        d="M 32.9 -4.7 L 34.6 -7.9 L 36.8 -10.4 L 37.8 -13.7 L 42.1 -15.9 L 46 -18.2 L 50.8 -20.1 L 54.2 -22.9 L 57.4 -20.7 L 61.9 -18.7 L 65.2 -20.1 L 68.7 -22.2 L 72 -23.3 L 75.2 -21.7 L 78.7 -18.2 L 82.1 -17.1 L 83.8 -13.7 L 85.8 -11 L 88 -8 L 85.3 -5.2 L 81.8 -2.1 L 78.7 0.8 L 75.4 0.3 L 72 0.1 L 67.7 0.3 L 64.1 -2.2 L 60.2 0.3 L 57.4 1.4 L 54.1 3.1 L 50.6 1.6 L 47.6 0.2 L 44.2 0.2 L 41.1 1.1 L 38 2.3 L 35.5 -1.5 Z"
        fill="#5b5b53"
      />
      <path
        d="M 33 -5 L 42 -12 L 50 -10 L 57 -17 L 65 -11 L 73 -16 L 80 -9 L 88 -8 L 85.3 -5.2 L 81.8 -2.1 L 78.7 0.8 L 75.4 0.3 L 72 0.1 L 67.7 0.3 L 64.1 -2.2 L 60.2 0.3 L 57.4 1.4 L 54.1 3.1 L 50.6 1.6 L 47.6 0.2 L 44.2 0.2 L 41.1 1.1 L 38 2.3 L 35.5 -1.5 Z"
        fill="#4a4a44"
      />
      <path d="M 57 -17 L 61 -4 L 55 -7 Z" fill="#5b5b53" />
      <path d="M 73 -16 L 76 -3 L 70 -6 Z" fill="#5b5b53" />
      <path d="M 42 -12 L 45 -2 L 40 -4 Z" fill="#5b5b53" />
      <path
        d="M 38 -10 L 42 -14.5 L 46 -12 L 45 -8.5 L 42.5 -9.5 L 40.5 -7 Z"
        fill="#b4bfbf"
      />
      <path
        d="M 52.5 -14 L 57 -20 L 62 -15 L 61 -11 L 57.5 -13 L 55 -10 L 53.5 -12 Z"
        fill="#b4bfbf"
      />
      <path
        d="M 69 -14.5 L 73 -18.5 L 77.5 -14 L 76.5 -10.5 L 73.5 -12.5 L 71 -10 Z"
        fill="#b4bfbf"
      />
    </>
  );
}
