import { useReducedMotion } from "motion/react";
import { ReactNode, useEffect, useMemo, useRef } from "react";

import type { IconTileSize } from "ui/game/IconTile";

import type { GeneratedPlanet } from "lib/pixelArt/pixelArtSettings";
import { drawSpriteFrame, getPlanetSprite } from "lib/pixelArt/pixelSprites";

import { PlanetFrame } from "./PlanetFrame";
import { onPixelFrame } from "./pixelFrameTicker";
import { planetArtPixels } from "./planetArtPixels";

export interface PixelPlanetCanvasProps {
  planet: GeneratedPlanet;
  size: number;
  tile?: IconTileSize;
  // Shown where the planet cannot be drawn, such as a browser without
  // WebGL2.
  fallback: ReactNode;
}

// A generated planet in a size by size square, or a smaller one where there
// is less room, playing its loop while on
// screen unless it is still or the device asks for reduced motion.
export default function PixelPlanetCanvas(props: PixelPlanetCanvasProps) {
  const { planet, size, tile, fallback } = props;
  const reduceMotion = useReducedMotion();
  const pixels = planetArtPixels(size);
  const key = JSON.stringify(planet);
  // getPlanetSprite caches by settings, so the key alone decides the sprite.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const sprite = useMemo(() => getPlanetSprite(planet, pixels), [key, pixels]);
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

  if (!sprite) return <>{fallback}</>;
  // A ring makes the sprite wider than the planet, so it shrinks to fit. The
  // canvas's width is a share of its square, so it shrinks with the square;
  // its height follows from its own shape.
  const scale = Math.min(
    size / pixels,
    size / sprite.width,
    size / sprite.height,
  );
  return (
    <PlanetFrame size={size} tile={tile}>
      <canvas
        ref={ref}
        aria-hidden
        width={sprite.width}
        height={sprite.height}
        style={{
          width: `${(sprite.width * scale * 100) / size}%`,
          height: "auto",
          imageRendering: "pixelated",
        }}
      />
    </PlanetFrame>
  );
}
