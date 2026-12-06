import { ComponentPropsWithRef } from "react";

import { css, cx } from "styled-system/css";

/**
 * The width a track card needs before a row takes a second one: wide enough
 * for ten boxes, a title and its actions without crowding.
 */
const TRACK_MIN_WIDTH = "22rem";

const gridStyles = css({
  display: "grid",
  gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${TRACK_MIN_WIDTH}), 1fr))`,
  gap: "3",
  alignItems: "stretch",
  minWidth: 0,
});

/** Spans a grid's whole row: an empty state among the tracks. */
export const trackGridFullRowStyles = css({ gridColumn: "1 / -1" });

export type TrackGridProps = ComponentPropsWithRef<"div">;

/**
 * Progress tracks, clocks, connections and legacy tracks side by side
 * wherever there is room for two at a comfortable width, one column in a
 * sidebar, each row as tall as its tallest card. Every list of tracks uses
 * it, so their cards and boxes are the same size wherever they appear.
 */
export function TrackGrid(props: TrackGridProps) {
  const { className, ...rest } = props;
  return <div className={cx(gridStyles, className)} {...rest} />;
}
