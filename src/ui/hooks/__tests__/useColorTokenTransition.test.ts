import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { UIColorMode } from "ui/theme";

import { useColorTokenTransition } from "../useColorTokenTransition";

const root = document.documentElement;

function setReducedMotion(reduced: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: reduced })),
  );
}

function renderWithMode(initial: UIColorMode) {
  return renderHook(({ mode }) => useColorTokenTransition(mode), {
    initialProps: { mode: initial },
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  setReducedMotion(false);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("useColorTokenTransition", () => {
  it("leaves the page alone until the mode changes", () => {
    renderWithMode("dark");
    expect(root.style.transition).toBe("");
    expect(root.dataset.colorModeTurning).toBeUndefined();
  });

  it("moves the tokens and holds elements' own transitions while the mode turns", () => {
    const { rerender } = renderWithMode("dark");
    rerender({ mode: "light" });

    expect(root.style.transition).toContain("--colors-fg-default");
    expect(root.style.transition).toContain("--colors-bg-canvas");
    expect(root.dataset.colorModeTurning).toBe("");

    vi.advanceTimersByTime(2000);
    expect(root.dataset.colorModeTurning).toBe("");

    vi.advanceTimersByTime(400);
    expect(root.style.transition).toBe("");
    expect(root.dataset.colorModeTurning).toBeUndefined();
  });

  it("keeps holding when the mode turns back part way", () => {
    const { rerender } = renderWithMode("dark");
    rerender({ mode: "light" });
    vi.advanceTimersByTime(1500);
    rerender({ mode: "dark" });

    // The first turn's timer would have ended here.
    vi.advanceTimersByTime(1000);
    expect(root.dataset.colorModeTurning).toBe("");

    vi.advanceTimersByTime(1400);
    expect(root.dataset.colorModeTurning).toBeUndefined();
  });

  it("clears up when the page leaves mid turn", () => {
    const { rerender, unmount } = renderWithMode("dark");
    rerender({ mode: "light" });
    unmount();
    expect(root.style.transition).toBe("");
    expect(root.dataset.colorModeTurning).toBeUndefined();
  });

  it("changes at once under reduced motion", () => {
    setReducedMotion(true);
    const { rerender } = renderWithMode("dark");
    rerender({ mode: "light" });
    expect(root.style.transition).toBe("");
    expect(root.dataset.colorModeTurning).toBeUndefined();
  });
});
