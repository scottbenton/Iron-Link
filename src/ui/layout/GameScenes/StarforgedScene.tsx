import { useId } from "react";

import { scenePaint as paint } from "./scenePaint";

const stars = [
  [14, 18, 0.9],
  [40, 62, 0.6],
  [58, 24, 1.1],
  [84, 70, 0.6],
  [124, 20, 0.8],
  [150, 44, 0.6],
  [176, 22, 1],
  [296, 14, 0.8],
  [306, 104, 0.9],
  [282, 118, 0.6],
  [22, 104, 0.7],
  [196, 102, 0.6],
];

// The moon the ship is leaving: a circle far larger than the scene, so only
// the top of it shows along the scene's foot.
const moon = { cx: 160, cy: 494, r: 360 };

// A crater on the moon's face, placed by its angle round the moon from
// straight up and its depth in from the edge, and turned to lie along the
// curve there. The nearer the edge, the flatter it is drawn.
function crater(degrees: number, depth: number, rx: number, ry: number) {
  const angle = (degrees * Math.PI) / 180;
  const radius = moon.r - depth;
  return {
    x: Number((moon.cx + radius * Math.sin(angle)).toFixed(1)),
    y: Number((moon.cy - radius * Math.cos(angle)).toFixed(1)),
    rx,
    ry,
    turn: degrees,
  };
}

const craters = [
  crater(-14, 6, 12, 2.4),
  crater(-5, 12, 16, 3.6),
  crater(4, 6, 8, 1.8),
  crater(9, 14, 13, 3.2),
  crater(16, 5, 9, 2),
];

/**
 * Starforged: a well-used starship seen from above, climbing away from the
 * moon below it toward a ringed planet. The moon is the curve along the
 * foot of the scene.
 */
export function StarforgedScene() {
  const planetId = `${useId()}-planet`;
  return (
    <>
      <defs>
        <clipPath id={planetId}>
          <circle cx="238" cy="50" r="30" />
        </clipPath>
      </defs>
      <rect width="320" height="160" fill={paint.night} />
      {stars.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={paint.lit} />
      ))}
      <circle cx="92" cy="36" r="6" fill={paint.haze} />

      {/* The rings pass behind the planet, then in front of it. */}
      <g transform="rotate(-16 238 50)">
        <ellipse
          cx="238"
          cy="50"
          rx="54"
          ry="11"
          fill="none"
          stroke={paint.accent}
          strokeWidth="2.6"
        />
        <ellipse
          cx="238"
          cy="50"
          rx="44"
          ry="8"
          fill="none"
          stroke={paint.stone}
          strokeWidth="1.3"
        />
      </g>
      <circle cx="238" cy="50" r="30" fill={paint.shade} />
      <g clipPath={`url(#${planetId})`}>
        <rect x="204" y="33" width="70" height="6" fill={paint.haze} />
        <rect x="204" y="46" width="70" height="3" fill={paint.haze} />
        <rect x="204" y="57" width="70" height="7" fill={paint.haze} />
        <rect x="204" y="71" width="70" height="3" fill={paint.haze} />
        <circle cx="252" cy="58" r="32" fill={paint.night} opacity="0.4" />
      </g>
      <g transform="rotate(-16 238 50)">
        <path
          d="M184 50A54 11 0 0 0 292 50"
          fill="none"
          stroke={paint.accent}
          strokeWidth="2.6"
        />
        <path
          d="M194 50A44 8 0 0 0 282 50"
          fill="none"
          stroke={paint.stone}
          strokeWidth="1.3"
        />
      </g>

      {/* The moon below: its lit edge, and craters lying along its curve. */}
      <circle cx={moon.cx} cy={moon.cy} r={moon.r} fill={paint.shade} />
      <circle
        cx={moon.cx}
        cy={moon.cy}
        r={moon.r}
        fill="none"
        stroke={paint.glow}
        strokeWidth="1.2"
      />
      {craters.map((crater) => (
        <ellipse
          key={crater.x}
          cx={crater.x}
          cy={crater.y}
          rx={crater.rx}
          ry={crater.ry}
          transform={`rotate(${crater.turn} ${crater.x} ${crater.y})`}
          fill={paint.night}
          opacity="0.5"
        />
      ))}

      {/*
        The ship, from above: a blunt hull on a cross-strut between two
        engine pods, with a dish on one shoulder and an aerial on the other.
      */}
      <g transform="translate(124 84) rotate(-24)">
        <path
          d="M-37 -23.5L-53 -20L-37 -16.5ZM-37 16.5L-53 20L-37 23.5ZM-35 -4L-48 0L-35 4Z"
          fill={paint.accent}
        />
        <path d="M-22 -17H-15V17H-22Z" fill={paint.haze} />
        <path
          d="M-36 -24H-9L-5 -22V-18L-9 -16H-36ZM-36 16H-9L-5 18V22L-9 24H-36Z"
          fill={paint.stone}
        />
        <path
          d="M22 -8V-13M27 8L34 15"
          fill="none"
          stroke={paint.stone}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="22" cy="-14" r="4" fill={paint.stone} />
        <circle cx="22" cy="-14" r="1.4" fill={paint.night} />
        <path
          d="M40 -3V3L34 8H10L6 12H-20L-24 8H-32V-8H-24L-20 -12H6L10 -8H34Z"
          fill={paint.lit}
        />
        <path
          d="M-17 -10H3V-5H-17ZM-17 5H3V10H-17ZM-30 -6H-26V6H-30Z"
          fill={paint.stone}
        />
        <rect x="13" y="-8" width="4" height="16" fill={paint.accent} />
        <path d="M31 -3H36L38 -1.5V1.5L36 3H31Z" fill={paint.night} />
        <path
          d="M-38 -23H-36V-17H-38ZM-38 17H-36V23H-38ZM-35 -4H-32V4H-35Z"
          fill={paint.glow}
        />
      </g>
    </>
  );
}
