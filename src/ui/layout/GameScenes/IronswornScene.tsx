import { groundPath } from "./sceneGround";
import { scenePaint as paint } from "./scenePaint";

const stars = [
  [18, 22, 0.9],
  [52, 40, 0.7],
  [96, 16, 1],
  [134, 34, 0.7],
  [170, 14, 0.9],
  [204, 30, 0.6],
  [292, 20, 0.9],
  [304, 54, 0.6],
];

// The wooded ridge, and the rise in front of it that the longhouse is on.
const ridgeAt = (x: number) => 116 + 4 * Math.cos(x / 52);
const riseAt = (x: number) => 141 - 9 * Math.exp(-(((x - 150) / 80) ** 2));

// A pine rooted in the ridge at x: three tiers on a trunk that runs down
// into the ground, so no tree stands clear of the slope.
function pine(x: number, height: number): string {
  const base = ridgeAt(x) + 3;
  const w = height * 0.3;
  const tier = (top: number, bottom: number, half: number) =>
    `M${x - half} ${base - bottom}L${x} ${base - top}L${x + half} ${base - bottom}Z`;
  return (
    tier(height, height * 0.58, w * 0.6) +
    tier(height * 0.74, height * 0.3, w * 0.82) +
    tier(height * 0.46, height * 0.06, w) +
    `M${x - 1.2} ${base + 2}V${base - height * 0.1}H${x + 1.2}V${base + 2}Z`
  );
}

const pines = [
  pine(12, 26),
  pine(27, 33),
  pine(43, 24),
  pine(58, 30),
  pine(75, 22),
  pine(94, 17),
  pine(208, 16),
  pine(246, 23),
  pine(261, 31),
  pine(277, 25),
  pine(293, 34),
  pine(309, 26),
].join("");

/**
 * Ironsworn: a longhouse with its fire lit, on a rise below a wooded ridge
 * and snow peaks, with a full moon up. The house is the colour of the rise
 * and is drawn before it, so the ground closes over its feet.
 */
export function IronswornScene() {
  return (
    <>
      <rect width="320" height="160" fill={paint.sky} />
      {stars.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={paint.stone} />
      ))}
      <circle cx="250" cy="36" r="16" fill={paint.pale} />
      <circle cx="244" cy="31" r="3.5" fill={paint.lit} />
      <circle cx="256" cy="42" r="2.5" fill={paint.lit} />

      {/* The far range, moonlit, with snow on its three highest peaks. */}
      <path
        d="M0 106L28 80L46 94L78 52L104 88L126 66L158 100L186 60L214 94L240 74L272 102L300 82L320 96V160H0Z"
        fill={paint.haze}
      />
      <path
        d="M78 52L89 67L83 65L79 71L74 64L68 66ZM186 60L197 75L191 73L186 79L181 72L176 74ZM126 66L134 77L129 75L125 80L120 74Z"
        fill={paint.lit}
      />

      {/* The wooded ridge. */}
      <path d={pines} fill={paint.shade} />
      <path d={groundPath(ridgeAt)} fill={paint.shade} />

      {/* Smoke from the roof, then the longhouse. */}
      <path
        d="M150 98C145 92 156 87 151 79C147 73 156 69 152 62"
        fill="none"
        stroke={paint.stone}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M124 145V118L119 118L150 100L181 118L176 118V145Z"
        fill={paint.night}
      />
      <path
        d="M144 108L157 94M156 108L143 94"
        fill="none"
        stroke={paint.night}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect x="146" y="120" width="8" height="24" fill={paint.accent} />
      <rect x="131" y="122" width="5" height="5" fill={paint.accent} />
      <rect x="164" y="122" width="5" height="5" fill={paint.accent} />

      {/* The rise, and the firelight the open door throws across it. */}
      <path d={groundPath(riseAt)} fill={paint.night} />
      <path d="M146 132.5H154L161 140H139Z" fill={paint.accent} opacity="0.3" />
    </>
  );
}
