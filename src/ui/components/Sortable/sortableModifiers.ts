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
