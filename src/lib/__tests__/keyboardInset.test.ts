import { describe, expect, it } from "vitest";

import {
  KEYBOARD_OPEN_MIN_INSET,
  computeKeyboardInset,
  computeKeyboardOverlap,
  getPinnedToolbarShift,
  isKeyboardOpen,
  trackFullHeight,
} from "../keyboardInset";

describe("computeKeyboardInset", () => {
  it("is 0 with no keyboard", () => {
    expect(
      computeKeyboardInset({ fullHeight: 844, visualHeight: 844, scale: 1 }),
    ).toBe(0);
  });

  it("is how much shorter the visible area is than the full height", () => {
    expect(
      computeKeyboardInset({ fullHeight: 844, visualHeight: 508, scale: 1 }),
    ).toBe(336);
  });

  it("rounds to whole pixels", () => {
    expect(
      computeKeyboardInset({ fullHeight: 844, visualHeight: 507.6, scale: 1 }),
    ).toBe(336);
  });

  it("measures a pinch zoomed visible area at its unzoomed size", () => {
    expect(
      computeKeyboardInset({ fullHeight: 844, visualHeight: 422, scale: 2 }),
    ).toBe(0);
    expect(
      computeKeyboardInset({ fullHeight: 844, visualHeight: 254, scale: 2 }),
    ).toBe(336);
  });

  it("is never negative", () => {
    expect(
      computeKeyboardInset({ fullHeight: 788, visualHeight: 844, scale: 1 }),
    ).toBe(0);
  });
});

describe("computeKeyboardOverlap", () => {
  it("is the keyboard's height where the page keeps its height", () => {
    expect(
      computeKeyboardOverlap({
        layoutHeight: 844,
        visualHeight: 508,
        scale: 1,
      }),
    ).toBe(336);
  });

  it("is 0 where the page is resized to end at the keyboard", () => {
    expect(
      computeKeyboardOverlap({
        layoutHeight: 508,
        visualHeight: 508,
        scale: 1,
      }),
    ).toBe(0);
  });

  it("measures a pinch zoomed visible area at its unzoomed size", () => {
    expect(
      computeKeyboardOverlap({
        layoutHeight: 844,
        visualHeight: 254,
        scale: 2,
      }),
    ).toBe(336);
  });

  it("is never negative", () => {
    expect(
      computeKeyboardOverlap({
        layoutHeight: 788,
        visualHeight: 844,
        scale: 1,
      }),
    ).toBe(0);
  });
});

describe("trackFullHeight", () => {
  it("starts from the first measurement", () => {
    expect(trackFullHeight(null, 390, 844)).toEqual({
      width: 390,
      height: 844,
    });
  });

  it("keeps the tallest height at one width", () => {
    // The page resized to end at the keyboard, then back.
    const full = trackFullHeight({ width: 390, height: 844 }, 390, 508);
    expect(full).toEqual({ width: 390, height: 844 });
    expect(trackFullHeight(full, 390, 860)).toEqual({
      width: 390,
      height: 860,
    });
  });

  it("starts over at a new width", () => {
    expect(trackFullHeight({ width: 390, height: 844 }, 844, 390)).toEqual({
      width: 844,
      height: 390,
    });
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
      getPinnedToolbarShift(
        { inset: 0, overlap: 0, offsetTop: 0, scale: 1 },
        56,
      ),
    ).toBe(0);
    expect(
      getPinnedToolbarShift(
        { inset: 336, overlap: 336, offsetTop: 40, scale: 1 },
        56,
      ),
    ).toBe(0);
  });

  it("moves a toolbar scrolled above the visible area down to its top", () => {
    expect(
      getPinnedToolbarShift(
        { inset: 36, overlap: 36, offsetTop: 300, scale: 1 },
        56.4,
      ),
    ).toBe(244);
  });

  it("leaves the toolbar with the page while pinch zoomed", () => {
    expect(
      getPinnedToolbarShift(
        { inset: 122, overlap: 122, offsetTop: 300, scale: 2 },
        56,
      ),
    ).toBe(0);
  });
});
