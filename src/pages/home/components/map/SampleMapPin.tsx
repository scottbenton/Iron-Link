import {
  AnchorIcon,
  CampfireIcon,
  CastleTurretIcon,
  FlagIcon,
  HouseLineIcon,
  TreeEvergreenIcon,
} from "ui/icons";
import type { PhosphorIcon } from "ui/icons";

import { hexCenter } from "./hexGrid";
import type { SampleMapPlace, SampleMapPlaceKind } from "./sampleMapData";

const icons: Record<SampleMapPlaceKind, PhosphorIcon> = {
  settlement: HouseLineIcon,
  hold: CastleTurretIcon,
  harbour: AnchorIcon,
  wood: TreeEvergreenIcon,
  landmark: FlagIcon,
  camp: CampfireIcon,
};

// The disc is about 0.7 of a cell across, as the app sizes a pin.
const DISC_RADIUS = 7;
const ICON_SIZE = 9;

/**
 * A place on the map: its icon on a solid disc, and its name under it in
 * white with a dark edge, readable on any terrain. Drawn inside the map's
 * SVG, in map units.
 */
export function SampleMapPin(props: { place: SampleMapPlace }) {
  const { place } = props;
  const { x, y } = hexCenter(place.cell);
  const PlaceIcon = icons[place.kind];
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle
        r={DISC_RADIUS}
        fill="#17181c"
        stroke="rgba(255, 255, 255, 0.55)"
        strokeWidth={0.6}
      />
      <PlaceIcon
        x={-ICON_SIZE / 2}
        y={-ICON_SIZE / 2}
        width={ICON_SIZE}
        height={ICON_SIZE}
        color="#ffffff"
        weight="fill"
      />
      <text
        y={DISC_RADIUS + 7.5}
        textAnchor="middle"
        fontSize={6.2}
        fontWeight={600}
        fill="#ffffff"
        stroke="rgba(0, 0, 0, 0.75)"
        strokeWidth={1.8}
        strokeLinejoin="round"
        paintOrder="stroke"
        style={{ fontFamily: "var(--fonts-body)" }}
      >
        {place.name}
      </text>
    </g>
  );
}
