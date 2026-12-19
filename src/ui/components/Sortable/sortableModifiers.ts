import type { Modifier } from "@dnd-kit/core";

/** Keeps a dragged item in its column, so it can't slide sideways. */
export const lockToVerticalAxis: Modifier = ({ transform }) => ({
  ...transform,
  x: 0,
});

/** Keeps a dragged item in its row, so it can't slide up or down. */
export const lockToHorizontalAxis: Modifier = ({ transform }) => ({
  ...transform,
  y: 0,
});

interface Box {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/**
 * Limits a drag so the item, which sat at `start` when it was picked up,
 * stays inside `bounds`. Both are on-screen boxes; the drag's transform is
 * dnd-kit's before it adds any scrolling, so it is measured on screen too.
 */
export function clampToBounds<T extends { x: number; y: number }>(
  transform: T,
  start: Box,
  bounds: Box,
): T {
  const clamp = (value: number, min: number, max: number) =>
    Math.max(min, Math.min(value, Math.max(min, max)));
  return {
    ...transform,
    x: clamp(transform.x, bounds.left - start.left, bounds.right - start.right),
    y: clamp(transform.y, bounds.top - start.top, bounds.bottom - start.bottom),
  };
}
