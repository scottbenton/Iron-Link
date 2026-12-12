export interface GridItemPosition {
  left: number;
  top: number;
}

/**
 * The item a key moves to in a wrapping grid, read from where each item
 * sits: Left and Right step through the order, Up and Down keep to the
 * nearest column in the row above or below, Home and End go to the ends.
 * Undefined for other keys, or where there is nothing that way.
 */
export function getGridNeighbourIndex(
  items: GridItemPosition[],
  index: number,
  key: string,
): number | undefined {
  const last = items.length - 1;
  const from = items[index];
  if (!from) return undefined;
  switch (key) {
    case "ArrowLeft":
      return index > 0 ? index - 1 : undefined;
    case "ArrowRight":
      return index < last ? index + 1 : undefined;
    case "Home":
      return 0;
    case "End":
      return last;
    case "ArrowUp":
    case "ArrowDown": {
      const down = key === "ArrowDown";
      let rowTop: number | undefined;
      for (const { top } of items) {
        const beyond = down ? top > from.top : top < from.top;
        if (!beyond) continue;
        if (rowTop === undefined || (down ? top < rowTop : top > rowTop))
          rowTop = top;
      }
      if (rowTop === undefined) return undefined;
      let best: number | undefined;
      items.forEach(({ left, top }, candidate) => {
        if (top !== rowTop) return;
        if (
          best === undefined ||
          Math.abs(left - from.left) < Math.abs(items[best].left - from.left)
        )
          best = candidate;
      });
      return best;
    }
    default:
      return undefined;
  }
}
