import { scenePaint as paint } from "./scenePaint";

const stars = [
  [30, 20, 0.9],
  [74, 44, 0.6],
  [168, 18, 0.9],
  [236, 26, 1],
  [268, 48, 0.6],
  [298, 16, 0.8],
];

/**
 * More to play: a signpost in the foreground, its boards pointing three
 * ways, beside a road that runs over the hills to a pass in the mountains.
 */
export function MoreGamesScene() {
  return (
    <>
      <rect width="320" height="160" fill={paint.sky} />
      {stars.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={paint.stone} />
      ))}
      <path
        d="M0 98L40 72L70 90L110 62L150 92L190 74L230 96L270 68L320 94V160H0Z"
        fill={paint.haze}
      />
      <path
        d="M0 112C60 100 120 108 180 104S280 100 320 106V160H0Z"
        fill={paint.shade}
      />
      {/* The road, wide at the reader's feet, winding up to the pass. */}
      <path
        d="M180 160C174 146 178 132 194 121C210 111 224 104 229 96.5H231C231 106 228 116 222 124C214 135 236 148 256 160Z"
        fill={paint.stone}
        opacity="0.55"
      />
      {/* The signpost, close enough that its foot is out of view. */}
      <rect x="92" y="34" width="7" height="130" rx="1" fill={paint.night} />
      <path d="M99 42H144L154 50.5L144 59H99Z" fill={paint.lit} />
      <path d="M92 65H48L38 73.5L48 82H92Z" fill={paint.glow} />
      <path d="M99 88H138L148 96.5L138 105H99Z" fill={paint.accent} />
    </>
  );
}
