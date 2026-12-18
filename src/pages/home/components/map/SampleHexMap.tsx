import { useTranslation } from "react-i18next";

import { Box } from "ui/primitives";

import { SampleMapPin } from "./SampleMapPin";
import {
  HEX_RADIUS,
  HexCell,
  cellKey,
  hexCenter,
  hexPath,
  hexRoute,
} from "./hexGrid";
import {
  SAMPLE_MAP_BACKGROUND,
  SAMPLE_MAP_RIVERS,
  SAMPLE_MAP_ROADS,
  SAMPLE_MAP_ROAD_COLOR,
  SAMPLE_MAP_ROWS,
  SAMPLE_MAP_TERRAIN,
} from "./sampleMapData";
import { useSampleMapPlaces } from "./useSampleMapPlaces";

const riverCells = new Set(SAMPLE_MAP_RIVERS.flatMap(hexRoute).map(cellKey));

const cells: { cell: HexCell; terrain: string }[] = SAMPLE_MAP_ROWS.flatMap(
  (line, row) =>
    Array.from(line, (terrain, col) => {
      const cell = { col, row };
      return { cell, terrain: riverCells.has(cellKey(cell)) ? "~" : terrain };
    }),
);

// One path for each terrain, as the app's map fills each colour in one go.
const terrainPaths = Object.entries(SAMPLE_MAP_TERRAIN).map(
  ([terrain, color]) => ({
    color,
    d: cells
      .filter((item) => item.terrain === terrain)
      .map((item) => hexPath(item.cell))
      .join(""),
  }),
);

const gridPath = cells.map((item) => hexPath(item.cell)).join("");

const roadPaths = SAMPLE_MAP_ROADS.map((road) =>
  hexRoute(road)
    .map(hexCenter)
    .map((point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`)
    .join(" "),
);

// The window onto the map: inset by a cell all round, so its ragged edge of
// half cells is never in view.
const last = hexCenter({
  col: SAMPLE_MAP_ROWS[0].length - 1,
  row: SAMPLE_MAP_ROWS.length - 1,
});
const VIEW = {
  x: HEX_RADIUS,
  y: HEX_RADIUS / 2,
  width: last.x - HEX_RADIUS * 2,
  height: last.y - HEX_RADIUS,
};

/**
 * A static hex map with painted terrain, a river, roads and named places,
 * in the app map's colours. An SVG: no canvas and nothing loaded.
 *
 * The frame is a window onto the map, as the app's map screen is: the map
 * keeps its own scale and is centred behind it, so a narrow frame shows the
 * middle of the map at a readable size rather than all of it, tiny. It is
 * wider than it is tall at any width.
 */
export function SampleHexMap() {
  const { t } = useTranslation();
  const places = useSampleMapPlaces();
  return (
    <Box
      role="img"
      aria-label={t(
        "home.map.description",
        "A hex map of the Ironlands: the town of Hollowmere beside a lake, a road east past Caravan's Last Camp to Greywatch under the mountains, the Iron Pillar to the south-east, the Thornwood to the north and Saltmarsh Landing on the coast.",
      )}
      style={{ background: SAMPLE_MAP_BACKGROUND }}
      css={{
        position: "relative",
        overflow: "hidden",
        borderRadius: "lg",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: "border.default",
        aspectRatio: "4 / 3",
        "@container home (min-width: 900px)": { aspectRatio: "16 / 9" },
        "& > svg": {
          position: "absolute",
          top: "50%",
          left: "50%",
          // Never smaller than the frame, never so small a cell is
          // unreadable.
          width: "max(100%, 900px)",
          height: "auto",
          minHeight: "100%",
          transform: "translate(-50%, -50%)",
          display: "block",
        },
      }}
    >
      <svg
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
        focusable="false"
      >
        {terrainPaths.map((terrain) => (
          <path
            key={terrain.color}
            d={terrain.d}
            fill={terrain.color}
            stroke={terrain.color}
            strokeWidth={0.4}
          />
        ))}
        <path
          d={gridPath}
          fill="none"
          stroke="rgba(255, 255, 255, 0.16)"
          strokeWidth={0.35}
        />
        {roadPaths.map((points) => (
          <polyline
            key={points}
            points={points}
            fill="none"
            stroke={SAMPLE_MAP_ROAD_COLOR}
            strokeWidth={HEX_RADIUS * 0.22}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {places.map((place) => (
          <SampleMapPin key={place.name} place={place} />
        ))}
      </svg>
    </Box>
  );
}
