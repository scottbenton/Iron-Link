import { CSSProperties, Fragment, useEffect, useId, useState } from "react";

import { css } from "styled-system/css";

import { duskStars } from "./duskStars";
import { PennantTone, pennantShadow, pennantShapes } from "./pennant";
import { SUN } from "./sun";

// How long the land and the sky take to change, and the curve they follow.
// The page's surfaces change on the same clock (useColorTokenTransition).
const LAND = "2s cubic-bezier(0.65, 0, 0.35, 1)";

const svgStyles = css({
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  display: "block",
  pointerEvents: "none",
  // Nothing moves until the scene has been on the page a moment, so it
  // opens in the mode's own state instead of playing its way there.
  "&:not([data-settled]) *": { transition: "none!" },
  _reducedMotion: { "& *": { transition: "none!" } },
});

// The night sky lies over the day sky and fades away at dawn.
const nightSkyStyles = css({
  opacity: 0,
  transition: `opacity ${LAND}`,
  _dark: { opacity: 1 },
});

// The red of the last light. By day a trace of it stays as the dawn's blush.
const duskGlowStyles = css({
  opacity: 0.3,
  transition: `opacity ${LAND}`,
  _dark: { opacity: 1 },
});

// Stars go out early at dawn and come out late at dusk.
const starsStyles = css({
  opacity: 0,
  transition: "opacity 0.7s ease-out",
  _dark: { opacity: 1, transition: "opacity 1.3s ease-in 0.9s" },
});

// The sun rises and sets straight over the spot the dusk glow is centred
// on, so the light has one source by day and by night. It clears the range
// as the sky is half lit. Setting, it gathers speed and is down behind
// the range by the time the sky is half dark.
const sunRiseStyles = css({
  transform: "translateY(0px)",
  transition: "transform 2.2s cubic-bezier(0.5, 0, 0.25, 1)",
  _dark: {
    transform: "translateY(150px)",
    transition: "transform 1.4s cubic-bezier(0.4, 0, 0.8, 0.7)",
  },
});

// Deep in colour on the horizon, paling as it climbs.
const sunStyles = css({
  fill: "color-mix(in oklab, {colors.ring.end} 24%, {colors.white})",
  transition: `fill ${LAND}`,
  _dark: {
    fill: "color-mix(in oklab, {colors.ring.end} 70%, {colors.ring.start})",
  },
});

// The sun's light in the air around it, which arrives after the sun does.
const haloStyles = css({
  opacity: 1,
  transition: "opacity 1.6s ease-out 0.5s",
  _dark: { opacity: 0, transition: "opacity 1s ease-in" },
});

const farStyles = css({
  fill: "color-mix(in oklab, {colors.ring.start} 22%, {colors.gray.300})",
  opacity: 0.92,
  transition: `fill ${LAND}, opacity ${LAND}`,
  _dark: { fill: "{colors.gray.900}", opacity: 0.86 },
});

const middleStyles = css({
  fill: "color-mix(in oklab, {colors.ring.start} 10%, {colors.gray.200})",
  transition: `fill ${LAND}`,
  _dark: { fill: "{colors.gray.950}" },
});

// The page's own canvas, in either mode. It has no transition of its own:
// it follows the canvas token, which the page moves, so the near ground and
// the page under it stay one colour all the way through.
const nearStyles = css({ fill: "bg.canvas" });

// What the pennant is made of. Each has its own colour against the morning;
// at night they are all the colour of the ground, a silhouette.
const toneStyles: Record<PennantTone, string> = {
  iron: css({
    fill: "color-mix(in oklab, {colors.ring.start} 10%, {colors.gray.800})",
    transition: `fill ${LAND}`,
    _dark: { fill: "{colors.gray.950}" },
  }),
  litEdge: css({
    fill: "color-mix(in oklab, {colors.ring.end} 55%, {colors.gray.400})",
    transition: `fill ${LAND}`,
    _dark: { fill: "{colors.gray.950}" },
  }),
  cloth: css({
    fill: "color-mix(in oklab, {colors.ring.start} 80%, {colors.gray.800})",
    transition: `fill ${LAND}`,
    _dark: { fill: "{colors.gray.950}" },
  }),
  clothShade: css({
    fill: "color-mix(in oklab, {colors.ring.start} 66%, {colors.gray.900})",
    transition: `fill ${LAND}`,
    _dark: { fill: "{colors.gray.950}" },
  }),
};

// The pennant's shadow, thrown toward the reader once the sun is up.
const shadowStyles = css({
  opacity: 1,
  transition: "opacity 1.1s ease-out 1.1s",
  _dark: { opacity: 0, transition: "opacity 0.5s ease-in" },
});

const paint = {
  nightTop: "var(--colors-black)",
  nightLow: "var(--colors-gray-950)",
  nightHorizon: "var(--colors-gray-900)",
  dayTop:
    "color-mix(in oklab, var(--colors-ring-start) 5%, var(--colors-gray-100))",
  dayLow:
    "color-mix(in oklab, var(--colors-ring-end) 16%, var(--colors-gray-50))",
  dayHorizon:
    "color-mix(in oklab, var(--colors-ring-end) 44%, var(--colors-white))",
  star: "var(--colors-white)",
  glowStart: "var(--colors-ring-start)",
  glowEnd: "var(--colors-ring-end)",
  shadow: "var(--colors-gray-950)",
};

const stop = (color: string, opacity = 1): CSSProperties => ({
  stopColor: color,
  stopOpacity: opacity,
});

/** The scene's frame, which the sky's gradients are measured against. */
const FRAME_WIDTH = 1600;

const FAR_RANGE =
  "M0 612 C 90 596, 170 566, 262 574 S 410 622, 500 604 S 620 548, 706 554 S 800 606, 880 602 S 1090 540, 1230 552 S 1446 606, 1600 588";

const NEAR_GROUND =
  "M0 828 C 110 812, 230 816, 350 828 S 560 824, 680 812 S 900 770, 1010 768 C 1080 768, 1150 780, 1230 796 S 1380 824, 1460 820 S 1560 808, 1600 812 L1600 1070 L0 1070 Z";

/**
 * The home page's landscape by night and by day, following the colour mode
 * it is rendered in. In dark mode it is dusk: stars, and the last light
 * glowing on the horizon to the right of the pennant. In light mode the sun
 * has come up from behind the far range where that glow was, the sky and
 * the hills are pale tints of the scheme's ring colours, and the pennant
 * stands in colour with its pole's shadow on the ground. The near ground is
 * the page's canvas in both, so the scene runs into the page below.
 *
 * Every part changes by a CSS transition, so switching the mode plays the
 * sunrise or the sunset, and switching again part way turns it round.
 * Drawn to a 1600 by 1000 frame and cropped from the bottom centre, which
 * keeps the pennant and the sun in view on a phone. It fills its nearest
 * positioned ancestor and is decoration: screen readers skip it.
 */
export function DayNightScene() {
  const id = useId();
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), 200);
    return () => clearTimeout(timer);
  }, []);
  const ids = {
    nightSky: `${id}-night-sky`,
    daySky: `${id}-day-sky`,
    glow: `${id}-glow`,
    core: `${id}-core`,
    haze: `${id}-haze`,
    halo: `${id}-halo`,
    shadow: `${id}-shadow`,
    aboveFarRange: `${id}-above-far-range`,
    onNearGround: `${id}-on-near-ground`,
    aboveGround: `${id}-above-ground`,
    shadeClip: (index: number) => `${id}-shade-clip-${index}`,
  };

  return (
    <svg
      className={svgStyles}
      data-day-night-scene=""
      // Its transitions are the turn, so they run through it
      // (useColorTokenTransition).
      data-turns-with-color-mode=""
      data-settled={settled ? "" : undefined}
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id={ids.nightSky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop(paint.nightTop)} />
          <stop offset="0.5" style={stop(paint.nightLow)} />
          <stop offset="0.7" style={stop(paint.nightHorizon)} />
        </linearGradient>
        <linearGradient id={ids.daySky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop(paint.dayTop)} />
          <stop offset="0.42" style={stop(paint.dayLow)} />
          <stop offset="0.68" style={stop(paint.dayHorizon)} />
        </linearGradient>
        <radialGradient
          id={ids.glow}
          cx={SUN.x / FRAME_WIDTH}
          cy="0.72"
          r="0.62"
        >
          <stop offset="0" style={stop(paint.glowStart, 0.5)} />
          <stop offset="0.4" style={stop(paint.glowStart, 0.16)} />
          <stop offset="1" style={stop(paint.glowStart, 0)} />
        </radialGradient>
        <radialGradient id={ids.core} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={stop(paint.glowEnd, 0.6)} />
          <stop offset="0.45" style={stop(paint.glowEnd, 0.18)} />
          <stop offset="1" style={stop(paint.glowEnd, 0)} />
        </radialGradient>
        <linearGradient id={ids.haze} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop(paint.glowStart, 0)} />
          <stop offset="0.6" style={stop(paint.glowStart, 0.14)} />
          <stop offset="1" style={stop(paint.glowStart, 0)} />
        </linearGradient>
        <radialGradient id={ids.halo} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={stop(paint.glowEnd, 0.85)} />
          <stop offset="0.3" style={stop(paint.glowEnd, 0.4)} />
          <stop offset="1" style={stop(paint.glowEnd, 0)} />
        </radialGradient>
        <linearGradient
          id={ids.shadow}
          gradientUnits="userSpaceOnUse"
          x1={pennantShadow.from[0]}
          y1={pennantShadow.from[1]}
          x2={pennantShadow.to[0]}
          y2={pennantShadow.to[1]}
        >
          <stop offset="0" style={stop(paint.shadow, pennantShadow.strength)} />
          <stop
            offset="0.45"
            style={stop(paint.shadow, pennantShadow.strength * 0.45)}
          />
          <stop offset="1" style={stop(paint.shadow, 0)} />
        </linearGradient>
        {/* The sky above the far range, where the sun can be seen. */}
        <clipPath id={ids.aboveFarRange}>
          <path d={`${FAR_RANGE} L1600 -200 L0 -200 Z`} />
        </clipPath>
        <clipPath id={ids.onNearGround}>
          <path d={NEAR_GROUND} />
        </clipPath>
        <clipPath id={ids.aboveGround}>
          <rect width="1600" height="940" />
        </clipPath>
        {/* A shape's shade is cut to the shape. */}
        {pennantShapes.map(
          (shape, index) =>
            shape.shade && (
              <clipPath key={shape.d} id={ids.shadeClip(index)}>
                <path d={shape.d} />
              </clipPath>
            ),
        )}
      </defs>

      {/*
        The sky stops under the near ground, and so do the ridges below.
        Only the near ground reaches the frame's bottom edge, so no other
        colour can show through where that edge falls between two pixels.
      */}
      <g clipPath={`url(#${ids.aboveGround})`}>
        <rect width="1600" height="1000" fill={`url(#${ids.daySky})`} />
        <rect
          className={nightSkyStyles}
          width="1600"
          height="1000"
          fill={`url(#${ids.nightSky})`}
        />
        <rect
          className={duskGlowStyles}
          width="1600"
          height="1000"
          fill={`url(#${ids.glow})`}
        />
        <g className={starsStyles}>
          {duskStars.map((star) => (
            <circle
              key={`${star.x}-${star.y}`}
              cx={star.x}
              cy={star.y}
              r={star.r}
              style={{ fill: paint.star, opacity: star.opacity }}
            />
          ))}
        </g>
      </g>

      {/* Everything on the ground sits a little low, leaving the sky to the words. */}
      <g transform="translate(0 70)">
        <ellipse
          className={duskGlowStyles}
          cx={SUN.x}
          cy="640"
          rx="420"
          ry="170"
          fill={`url(#${ids.core})`}
        />

        {/* The sun's light, then the sun, which only shows above the range. */}
        <g className={sunRiseStyles}>
          <circle
            className={haloStyles}
            cx={SUN.x}
            cy={SUN.y}
            r="330"
            fill={`url(#${ids.halo})`}
          />
        </g>
        <g clipPath={`url(#${ids.aboveFarRange})`}>
          <g className={sunRiseStyles}>
            <circle className={sunStyles} cx={SUN.x} cy={SUN.y} r={SUN.r} />
          </g>
        </g>

        {/*
          The far range, softened by the haze of the light. It dips behind
          the pennant, so its top stands clear against the sky.
        */}
        <path className={farStyles} d={`${FAR_RANGE} L1600 870 L0 870 Z`} />
        <rect y="560" width="1600" height="240" fill={`url(#${ids.haze})`} />

        {/* The middle ridge. */}
        <path
          className={middleStyles}
          d="M0 708 C 120 690, 236 652, 352 662 S 520 718, 642 706 S 790 668, 884 676 S 1030 716, 1124 704 S 1306 652, 1420 664 S 1540 690, 1600 684 L1600 870 L0 870 Z"
        />
        <rect y="650" width="1600" height="170" fill={`url(#${ids.haze})`} />

        {/*
          The pennant, then the near ground, which closes over the pole's
          foot, and the shadow, clipped to the ground so that it starts on
          the line where the two meet.
        */}
        {pennantShapes.map((shape, index) => (
          <Fragment key={shape.d}>
            <path className={toneStyles[shape.tone]} d={shape.d} />
            {shape.shade && (
              <path
                className={toneStyles[shape.shade.tone]}
                d={shape.shade.d}
                clipPath={`url(#${ids.shadeClip(index)})`}
              />
            )}
          </Fragment>
        ))}
        <path className={nearStyles} d={NEAR_GROUND} />
        <g clipPath={`url(#${ids.onNearGround})`}>
          <path
            className={shadowStyles}
            d={pennantShadow.d}
            fill={`url(#${ids.shadow})`}
          />
        </g>
      </g>
    </svg>
  );
}
