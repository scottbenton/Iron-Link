import type { Modifier } from "@dnd-kit/core";
import { describe, expect, it } from "vitest";

import {
  clampToBounds,
  lockToHorizontalAxis,
  lockToVerticalAxis,
} from "../sortableModifiers";

const drag = { x: 40, y: -25, scaleX: 1, scaleY: 1 };
const apply = (modifier: Modifier) =>
  modifier({ transform: drag } as Parameters<Modifier>[0]);

describe("sortable modifiers", () => {
  it("keeps a column's item from sliding sideways", () => {
    expect(apply(lockToVerticalAxis)).toEqual({ ...drag, x: 0 });
  });

  it("keeps a row's item from sliding up or down", () => {
    expect(apply(lockToHorizontalAxis)).toEqual({ ...drag, y: 0 });
  });
});

describe("clampToBounds", () => {
  const list = { top: 100, right: 300, bottom: 400, left: 0 };
  const item = { top: 150, right: 300, bottom: 200, left: 0 };

  it("stops an item at the start and end of its list", () => {
    expect(clampToBounds({ x: 0, y: -500 }, item, list)).toEqual({
      x: 0,
      y: -50,
    });
    expect(clampToBounds({ x: 0, y: 500 }, item, list)).toEqual({
      x: 0,
      y: 200,
    });
  });

  it("leaves a drag inside the list alone", () => {
    expect(clampToBounds({ x: 0, y: 120 }, item, list)).toEqual({
      x: 0,
      y: 120,
    });
  });
});
