import { describe, expect, it } from "vitest";

import {
  KEYBOARD_OPEN_MIN_INSET,
  computeKeyboardInset,
  getPinnedToolbarShift,
  isKeyboardOpen,
} from "../keyboardInset";

describe("computeKeyboardInset", () => {
  it("is 0 with no keyboard", () => {
    expect(
      computeKeyboardInset({
        layoutHeight: 844,
        visualHeight: 844,
        visualOffsetTop: 0,
      }),
    ).toBe(0);
  });

  it("is the height the keyboard covers", () => {
    expect(
      computeKeyboardInset({
        layoutHeight: 844,
        visualHeight: 508,
        visualOffsetTop: 0,
      }),
    ).toBe(336);
  });

  it("counts the visible area scrolled down the layout viewport", () => {
    // iOS scrolls the layout viewport to keep a focused field in view.
    expect(
      computeKeyboardInset({
        layoutHeight: 844,
        visualHeight: 508,
        visualOffsetTop: 120,
      }),
    ).toBe(216);
  });

  it("rounds to whole pixels", () => {
    expect(
      computeKeyboardInset({
        layoutHeight: 844,
        visualHeight: 507.6,
        visualOffsetTop: 0,
      }),
    ).toBe(336);
  });

  it("is never negative, as while pinch zoom moves the visible area", () => {
    expect(
      computeKeyboardInset({
        layoutHeight: 844,
        visualHeight: 400,
        visualOffsetTop: 500,
      }),
    ).toBe(0);
  });
});

describe("isKeyboardOpen", () => {
  it("counts an inset from its minimum up as a keyboard", () => {
    expect(isKeyboardOpen(KEYBOARD_OPEN_MIN_INSET)).toBe(true);
    expect(isKeyboardOpen(336)).toBe(true);
  });

  it("counts browser chrome's smaller gaps as no keyboard", () => {
    expect(isKeyboardOpen(0)).toBe(false);
    expect(isKeyboardOpen(KEYBOARD_OPEN_MIN_INSET - 1)).toBe(false);
  });
});

describe("getPinnedToolbarShift", () => {
  it("leaves a toolbar in view where it is", () => {
    expect(
      getPinnedToolbarShift({ inset: 0, offsetTop: 0, scale: 1 }, 56),
    ).toBe(0);
    expect(
      getPinnedToolbarShift({ inset: 336, offsetTop: 40, scale: 1 }, 56),
    ).toBe(0);
  });

  it("moves a toolbar scrolled above the visible area down to its top", () => {
    expect(
      getPinnedToolbarShift({ inset: 36, offsetTop: 300, scale: 1 }, 56.4),
    ).toBe(244);
  });

  it("leaves the toolbar with the page while pinch zoomed", () => {
    expect(
      getPinnedToolbarShift({ inset: 122, offsetTop: 300, scale: 2 }, 56),
    ).toBe(0);
  });
});
