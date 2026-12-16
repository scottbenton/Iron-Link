import { useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";

import { Box } from "ui/primitives";

import type { SpaceBackground } from "lib/pixelArt/pixelArtSettings";
import { paintSpace } from "lib/pixelArt/pixelSpace";
import { LOOP_MS } from "lib/pixelArt/pixelSprites";
import { Camera, ViewSize } from "lib/worldMap/camera";

import { onPixelFrame } from "../pixelArt/pixelFrameTicker";

// CSS pixels per space pixel.
export const SPACE_PIXEL_SIZE = 3;
// How far space moves for each pixel the map pans: it sits far behind it.
const PARALLAX = 0.5;

export interface WorldMapSpaceCanvasProps {
  space: SpaceBackground;
  camera: Camera;
  view: ViewSize;
}

// Endless space behind a map, drawn at a fixed pixel size whatever the zoom.
// Panning moves it at half the map's pace; zooming leaves it where it is, so
// stars never stream past while zooming. Draws nothing without WebGL2, which
// leaves the map's plain ground.
export default function WorldMapSpaceCanvas(props: WorldMapSpaceCanvasProps) {
  const { space, camera, view } = props;
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLCanvasElement>(null);
  // Where space is, in screen pixels, and the camera it was moved for.
  const offset = useRef<{ x: number; y: number } | null>(null);
  const lastCamera = useRef<Camera | null>(null);
  const [failed, setFailed] = useState(false);

  const width = Math.ceil(view.width / SPACE_PIXEL_SIZE) + 1;
  const height = Math.ceil(view.height / SPACE_PIXEL_SIZE) + 1;

  useLayoutEffect(() => {
    const last = lastCamera.current;
    if (!offset.current) {
      offset.current = {
        x: camera.x * camera.scale * PARALLAX,
        y: camera.y * camera.scale * PARALLAX,
      };
    } else if (last && last.scale === camera.scale) {
      offset.current = {
        x: offset.current.x + (camera.x - last.x) * camera.scale * PARALLAX,
        y: offset.current.y + (camera.y - last.y) * camera.scale * PARALLAX,
      };
    }
    lastCamera.current = camera;

    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (failed || !canvas || !ctx || !width || !height) return;
    const x = offset.current.x / SPACE_PIXEL_SIZE;
    const y = offset.current.y / SPACE_PIXEL_SIZE;
    const left = Math.floor(x);
    const top = Math.floor(y);
    // The fraction left over moves the canvas, so panning stays smooth.
    canvas.style.transform = `translate(${-(x - left) * SPACE_PIXEL_SIZE}px, ${
      -(y - top) * SPACE_PIXEL_SIZE
    }px)`;
    const draw = (now: number | null) => {
      if (
        !paintSpace(
          ctx,
          space,
          left,
          top,
          width,
          height,
          now === null ? null : (now % LOOP_MS) / LOOP_MS,
        )
      )
        setFailed(true);
    };
    const animate = space.animate && !reduceMotion;
    draw(animate ? performance.now() : null);
    if (!animate) return;
    return onPixelFrame(draw);
  }, [space, camera, width, height, reduceMotion, failed]);

  if (failed) return null;
  return (
    <Box position="absolute" inset="0" overflow="hidden" pointerEvents="none">
      <canvas
        ref={ref}
        aria-hidden
        width={width}
        height={height}
        style={{
          display: "block",
          width: width * SPACE_PIXEL_SIZE,
          height: height * SPACE_PIXEL_SIZE,
          imageRendering: "pixelated",
        }}
      />
    </Box>
  );
}
