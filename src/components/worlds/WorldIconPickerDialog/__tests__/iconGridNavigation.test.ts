// @vitest-environment node
import { describe, expect, it } from "vitest";

import { getGridNeighbourIndex } from "../iconGridNavigation";

// Three columns, with a short last row and a second section below it.
const items = [
  { left: 0, top: 0 },
  { left: 50, top: 0 },
  { left: 100, top: 0 },
  { left: 0, top: 50 },
  { left: 50, top: 50 },
  { left: 0, top: 130 },
  { left: 50, top: 130 },
  { left: 100, top: 130 },
];

describe("getGridNeighbourIndex", () => {
  it("steps through the order with Left, Right, Home and End", () => {
    expect(getGridNeighbourIndex(items, 2, "ArrowRight")).toBe(3);
    expect(getGridNeighbourIndex(items, 3, "ArrowLeft")).toBe(2);
    expect(getGridNeighbourIndex(items, 0, "ArrowLeft")).toBeUndefined();
    expect(getGridNeighbourIndex(items, 4, "Home")).toBe(0);
    expect(getGridNeighbourIndex(items, 4, "End")).toBe(7);
  });

  it("keeps to the nearest column across rows and sections", () => {
    expect(getGridNeighbourIndex(items, 1, "ArrowDown")).toBe(4);
    // The row below is short, so the last column lands on its last item.
    expect(getGridNeighbourIndex(items, 2, "ArrowDown")).toBe(4);
    expect(getGridNeighbourIndex(items, 4, "ArrowDown")).toBe(6);
    expect(getGridNeighbourIndex(items, 7, "ArrowUp")).toBe(4);
    expect(getGridNeighbourIndex(items, 1, "ArrowUp")).toBeUndefined();
    expect(getGridNeighbourIndex(items, 1, "Enter")).toBeUndefined();
  });
});
