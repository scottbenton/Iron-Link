import { describe, expect, it } from "vitest";

import { PaintableGrid, cellAt, cellCenter, cellDistance } from "../grid";
import {
  keepPointInView,
  moveMapCursor,
  placeMapCursor,
} from "../keyboardCursor";

const grids: PaintableGrid[] = ["hex_pointy", "hex_flat", "square"];

function press(grid: PaintableGrid, keys: string[]) {
  return keys.reduce(
    (cursor, key) => moveMapCursor(grid, cursor, key)!,
    placeMapCursor(grid, { x: 0, y: 0 }),
  );
}

describe("map keyboard cursor", () => {
  it.each(grids)("steps to a neighbouring cell and back (%s)", (grid) => {
    const origin = { x: 0, y: 0 };
    for (const [there, back] of [
      ["ArrowLeft", "ArrowRight"],
      ["ArrowUp", "ArrowDown"],
    ]) {
      const moved = cellAt(grid, press(grid, [there]));
      expect(cellDistance(grid, origin, moved)).toBe(1);
      expect(cellAt(grid, press(grid, [there, back]))).toEqual(origin);
    }
  });

  it.each(grids)("keeps its column going up and down (%s)", (grid) => {
    const cell = cellAt(grid, press(grid, ["ArrowUp", "ArrowUp"]));
    expect(cellCenter(grid, cell).x).toBeCloseTo(0);
  });

  it("ignores other keys", () => {
    expect(moveMapCursor("square", { x: 0, y: 0 }, "Enter")).toBeUndefined();
  });

  it("pans only as far as keeps the cursor inside the view", () => {
    const camera = { x: 0, y: 0, scale: 2 };
    const view = { width: 200, height: 100 };
    expect(keepPointInView(camera, view, { x: 10, y: 0 }, 20)).toBe(camera);
    // 60 map units right is 220px on screen, 40px past the 180px edge.
    expect(keepPointInView(camera, view, { x: 60, y: 0 }, 20)).toEqual({
      x: 20,
      y: 0,
      scale: 2,
    });
  });
});
