import type { Modifier } from "@dnd-kit/core";
import { describe, expect, it } from "vitest";

import { lockToHorizontalAxis, lockToVerticalAxis } from "../sortableModifiers";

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
