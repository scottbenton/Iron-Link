import { useReducedMotion } from "motion/react";
import { ReactNode, useEffect, useRef, useState } from "react";

import type { GeneratedPlanet } from "lib/pixelArt/pixelArtSettings";
import {
  PlanetSprite,
  drawSpriteFrame,
  loadPlanetSprite,
  peekPlanetSprite,
} from "lib/pixelArt/pixelSprites";

import { PlanetFrame } from "./PlanetFrame";
import { onPixelFrame } from "./pixelFrameTicker";
import { PLANET_ART_PIXELS } from "./planetArtPixels";
import { PLANET_SHARE, getPlanetBodyShare } from "./planetBodyShare";

export interface PixelPlanetCanvasProps {
  planet: GeneratedPlanet;
  size: number;
  // Draws a sector's patch of space as a disc, as on a map; elsewhere it
  // fills its square.
  round?: boolean;
  // Shown where the planet cannot be drawn, such as a browser without
  // WebGL2.
  fallback: ReactNode;
  // Whether the art is drawn larger than its square, a plain planet's body
  // filling it and a ring or flares reaching past it, as on a map.
  spill?: boolean;
}

// A generated planet on a size by size dark square, or a smaller one where
// there is less room, playing its loop while on screen unless it is still or
// the device asks for reduced motion.
export default function PixelPlanetCanvas(props: PixelPlanetCanvasProps) {
  const { planet, size, round = false, fallback, spill = false } = props;
  const reduceMotion = useReducedMotion();
  const key = JSON.stringify({ ...planet, round });
  // A planet drawn before shows at once; a new one shows its empty square
  // while it is drawn off the main thread.
  const drawn = peekPlanetSprite(planet, PLANET_ART_PIXELS, round);
  const [loaded, setLoaded] = useState<{
    key: string;
    sprite: PlanetSprite | null;
  }>();
  const sprite =
    drawn !== undefined
      ? drawn
      : loaded?.key === key
        ? loaded.sprite
        : undefined;
  useEffect(() => {
    if (peekPlanetSprite(planet, PLANET_ART_PIXELS, round) !== undefined)
      return;
    let live = true;
    loadPlanetSprite(planet, PLANET_ART_PIXELS, round).then((next) => {
      if (live) setLoaded({ key, sprite: next });
    });
    return () => {
      live = false;
    };
    // The key alone decides the planet and its shape.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!sprite || !ctx) return;
    drawSpriteFrame(sprite, ctx, 0);
    if (sprite.frames === 1 || reduceMotion) return;
    if (typeof IntersectionObserver === "undefined") {
      return onPixelFrame((now) => drawSpriteFrame(sprite, ctx, now));
    }
    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        stop ??= onPixelFrame((now) => drawSpriteFrame(sprite, ctx, now));
      } else {
        stop?.();
        stop = undefined;
      }
    });
    observer.observe(ctx.canvas);
    return () => {
      observer.disconnect();
      stop?.();
    };
  }, [sprite, reduceMotion]);

  if (sprite === undefined) return <PlanetFrame size={size} />;
  if (!sprite) return <>{fallback}</>;
  // The body is sized by its kind, and whatever surrounds it (a ring,
  // flares) still fits the square, unless the art spills past it: then
  // every kind is drawn larger by the same amount, a plain planet's body
  // filling the square. The canvas's width is a share of its square, so it
  // shrinks with the square; its height follows from its own shape. It is
  // placed on the square's centre rather than laid out in it, so art larger
  // than the square, like a ring or a binary star's orbit, reaches past every
  // side equally and never stretches the square.
  const bodyScale =
    (size * getPlanetBodyShare(planet, round)) / PLANET_ART_PIXELS;
  const scale = spill
    ? bodyScale / PLANET_SHARE
    : Math.min(bodyScale, size / sprite.width, size / sprite.height);
  return (
    <PlanetFrame size={size}>
      <canvas
        ref={ref}
        aria-hidden
        width={sprite.width}
        height={sprite.height}
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: `${(sprite.width * scale * 100) / size}%`,
          height: "auto",
          imageRendering: scale >= 1 ? "pixelated" : "auto",
        }}
      />
    </PlanetFrame>
  );
}
