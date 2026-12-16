import { useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";

import { Box } from "ui/primitives";

import type { SpaceBackground } from "lib/pixelArt/pixelArtSettings";
import { SPACE_DETAIL, paintSpace } from "lib/pixelArt/pixelSpace";
import { LOOP_MS } from "lib/pixelArt/pixelSprites";
import { Camera, ViewSize } from "lib/worldMap/camera";

import { onPixelFrame } from "../pixelArt/pixelFrameTicker";

// CSS pixels per space pixel at the map's default zoom.
export const SPACE_PIXEL_SIZE = 3;
// How far space moves for each pixel the map pans: it sits far behind it.
const PARALLAX = 0.5;
// How strongly space follows the map's zoom: as the square root of it, so it
// grows and shrinks with the map but less, as a far layer would.
const ZOOM_DEPTH = 0.5;
// Space pixels never shrink below this, which keeps a zoomed out map from
// drawing a screenful of tiny, costly space.
const MIN_PIXEL_SIZE = 1.5;

export interface WorldMapSpaceCanvasProps {
  space: SpaceBackground;
  camera: Camera;
  view: ViewSize;
}

function spacePixelSize(scale: number) {
  return Math.max(MIN_PIXEL_SIZE, SPACE_PIXEL_SIZE * scale ** ZOOM_DEPTH);
}

// Endless space behind a map, as a far layer: panning moves it at half the
// map's pace, and zooming grows or shrinks it less than the map, about the
// same point the map zooms about. Draws nothing without WebGL2, which leaves
// the map's plain ground.
export default function WorldMapSpaceCanvas(props: WorldMapSpaceCanvasProps) {
  const { space, camera, view } = props;
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLCanvasElement>(null);
  // The space pixel at the centre of the view, and the camera it is for.
  const centre = useRef<{ x: number; y: number } | null>(null);
  const lastCamera = useRef<Camera | null>(null);
  const [failed, setFailed] = useState(false);

  const pixelSize = spacePixelSize(camera.scale);
  const width = Math.ceil(view.width / pixelSize) + 1;
  const height = Math.ceil(view.height / pixelSize) + 1;

  useLayoutEffect(() => {
    centre.current = nextCentre(centre.current, lastCamera.current, camera);
    lastCamera.current = camera;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (failed || !canvas || !ctx || !width || !height) return;
    const x = centre.current.x - view.width / 2 / pixelSize;
    const y = centre.current.y - view.height / 2 / pixelSize;
    const left = Math.floor(x);
    const top = Math.floor(y);
    // The fraction left over moves the canvas, so panning stays smooth.
    canvas.style.transform = `translate(${-(x - left) * pixelSize}px, ${
      -(y - top) * pixelSize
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
  }, [space, camera, view, pixelSize, width, height, reduceMotion, failed]);

  if (failed) return null;
  return (
    <Box position="absolute" inset="0" overflow="hidden" pointerEvents="none">
      <canvas
        ref={ref}
        aria-hidden
        width={width * SPACE_DETAIL}
        height={height * SPACE_DETAIL}
        style={{
          display: "block",
          width: width * pixelSize,
          height: height * pixelSize,
          imageRendering: "pixelated",
        }}
      />
    </Box>
  );
}

// Where the centre of the view falls in space after the camera moves. A pan
// moves space by half as much as the map. A zoom keeps space still under the
// one screen point the map keeps still, so the two zoom about the same place.
function nextCentre(
  centre: { x: number; y: number } | null,
  last: Camera | null,
  camera: Camera,
) {
  const size = spacePixelSize(camera.scale);
  if (!centre || !last) {
    const perMapUnit = (camera.scale * PARALLAX) / size;
    return { x: camera.x * perMapUnit, y: camera.y * perMapUnit };
  }
  if (last.scale === camera.scale) {
    const perMapUnit = (camera.scale * PARALLAX) / size;
    return {
      x: centre.x + (camera.x - last.x) * perMapUnit,
      y: centre.y + (camera.y - last.y) * perMapUnit,
    };
  }
  // The map point that stays put on screen, and where it is from the centre.
  const pivot = (from: number, to: number) =>
    (to * camera.scale - from * last.scale) / (camera.scale - last.scale);
  const fromCentre = {
    x: (pivot(last.x, camera.x) - last.x) * last.scale,
    y: (pivot(last.y, camera.y) - last.y) * last.scale,
  };
  const lastSize = spacePixelSize(last.scale);
  return {
    x: centre.x + fromCentre.x * (1 / lastSize - 1 / size),
    y: centre.y + fromCentre.y * (1 / lastSize - 1 / size),
  };
}
