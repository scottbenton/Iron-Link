import { scenePaint as paint } from "./scenePaint";

const stars = [
  [6, 12, 0.8],
  [62, 14, 1],
  [92, 34, 0.6],
  [186, 18, 0.9],
  [214, 36, 0.6],
  [296, 26, 0.9],
  [304, 62, 0.6],
  [276, 12, 0.7],
];

// One palm frond from the crown at (x, y) to its tip: a blade that arches
// up and over before it droops.
function frond(x: number, y: number, dx: number, dy: number, arch: number) {
  const length = Math.hypot(dx, dy);
  // The side of the frond that faces the sky.
  const side = dx >= 0 ? 1 : -1;
  const nx = (side * dy) / length;
  const ny = (-side * dx) / length;
  const along = (lift: number) =>
    `${(x + dx / 2 + nx * lift).toFixed(1)} ${(y + dy / 2 + ny * lift).toFixed(1)}`;
  return `M${x} ${y}Q${along(arch)} ${x + dx} ${y + dy}Q${along(arch - 6)} ${x} ${y}Z`;
}

// The head of a palm: seven fronds fanned round the crown.
function palmCrown(x: number, y: number) {
  return [
    frond(x, y, -19, 8, 12),
    frond(x, y, -19, -3, 9),
    frond(x, y, -11, -12, 6),
    frond(x, y, 2, -15, 4),
    frond(x, y, 13, -10, 6),
    frond(x, y, 20, -1, 9),
    frond(x, y, 18, 10, 12),
  ].join("");
}

// A square sail hung on the mast at x, seen from the side with the wind in
// it: straight along its head and foot, both edges bowed toward the bow.
function sail(
  x: number,
  top: number,
  foot: number,
  halfTop: number,
  halfFoot: number,
) {
  const middle = (top + foot) / 2;
  const half = (halfTop + halfFoot) / 2;
  const belly = 3.5;
  return (
    `M${x - halfTop} ${top}H${x + halfTop}` +
    `Q${x + half - belly} ${middle} ${x + halfFoot} ${foot}` +
    `H${x - halfFoot}` +
    `Q${x - half - belly} ${middle} ${x - halfTop} ${top}Z`
  );
}

/**
 * Sundered Isles: a three-masted ship under sail off a palm-topped island,
 * by the light of the two moons, the pale one high and the coloured one
 * low, each laid across the water.
 */
export function SunderedIslesScene() {
  return (
    <>
      <rect width="320" height="160" fill={paint.sky} />
      {stars.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={paint.stone} />
      ))}
      <circle cx="252" cy="48" r="21" fill={paint.pale} />
      <circle cx="245" cy="42" r="4" fill={paint.lit} />
      <circle cx="259" cy="55" r="3" fill={paint.lit} />
      <circle cx="212" cy="80" r="10" fill={paint.accent} />
      <circle cx="209" cy="77" r="2.2" fill={paint.night} opacity="0.25" />
      <circle cx="216" cy="84" r="1.5" fill={paint.night} opacity="0.25" />

      {/* The sea, with each moon's light broken across it. */}
      <rect y="106" width="320" height="54" fill={paint.shade} />
      <path
        d="M238 113H266M243 121H261M247 129H257"
        stroke={paint.pale}
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path
        d="M204 113H220M208 120H216"
        stroke={paint.accent}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M20 118H52M84 126H118M276 124H304M150 134H186M36 138H62M268 140H304"
        stroke={paint.haze}
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* The island and its palms. */}
      <path
        d="M0 106V76L12 68L28 72L40 84L58 88L72 98L84 106Z"
        fill={paint.night}
      />
      <path
        d="M24 74C21 62 25 48 28 34M50 88C53 78 54 70 62 62"
        fill="none"
        stroke={paint.night}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path d={palmCrown(28, 34) + palmCrown(62, 62)} fill={paint.night} />

      {/*
        The ship, sailing left with the wind behind her: the hull, a jib on
        the bowsprit's stay, then three masts of square sails, bellied
        toward the bow.
      */}
      <g transform="translate(154 116)">
        <path
          d="M-40 -11L-58 -18L-24 -53M-24 -8V-53M0 -8V-65M22 -15V-50"
          fill="none"
          stroke={paint.night}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M-56 -18L-37 -39Q-41 -27 -37 -15Z" fill={paint.stone} />
        <path
          d={
            sail(-24, -51, -37, 6, 8) +
            sail(-24, -35, -14, 8, 10) +
            sail(0, -62, -51, 4.5, 6) +
            sail(0, -49, -35, 6.5, 9) +
            sail(0, -33, -12, 9, 11)
          }
          fill={paint.pale}
        />
        <path
          d={sail(22, -48, -37, 5, 6.5) + sail(22, -35, -20, 6.5, 8)}
          fill={paint.lit}
        />
        <path d="M0 -65L-11 -62.5L0 -60Z" fill={paint.accent} />
        <path
          d="M-44 -13L-36 -8H22V-15H42L40 -6Q38 0 34 1H-30Q-38 0 -44 -13Z"
          fill={paint.night}
        />
        <path d="M27 -12H30V-9H27ZM33 -12H36V-9H33Z" fill={paint.accent} />
        <path
          d="M-52 2H-34M-24 3H12M20 2H50"
          fill="none"
          stroke={paint.haze}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>

      <path
        d="M0 148Q20 142 40 148T80 148T120 148T160 148T200 148T240 148T280 148T320 148V160H0Z"
        fill={paint.night}
      />
    </>
  );
}
