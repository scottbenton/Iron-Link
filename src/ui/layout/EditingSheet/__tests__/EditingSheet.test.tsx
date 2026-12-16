import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EditingSheet } from "../EditingSheet";
import { VISIBLE_AREA_SETTLE_MS } from "../useVisibleAreaBox";

class FakeVisualViewport extends EventTarget {
  offsetTop = 120;
  offsetLeft = 0;
  width = 390;
  height = 500;
}
let viewport: FakeVisualViewport;

// jsdom lays nothing out; the sheet's place measures this tall.
const PLACE_HEIGHT = 300;
const offsetHeight = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  "offsetHeight",
)!;

beforeEach(() => {
  vi.useFakeTimers();
  viewport = new FakeVisualViewport();
  Object.defineProperty(window, "visualViewport", {
    configurable: true,
    value: viewport,
  });
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
    configurable: true,
    get: () => PLACE_HEIGHT,
  });
});

afterEach(() => {
  vi.useRealTimers();
  Object.defineProperty(window, "visualViewport", {
    configurable: true,
    value: undefined,
  });
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", offsetHeight);
});

function renderSheet(onSettle = vi.fn()) {
  const sheet = (open: boolean) => (
    <EditingSheet open={open} onSettle={onSettle}>
      <input aria-label="Text" />
    </EditingSheet>
  );
  const view = render(sheet(false));
  const box = () => screen.getByRole("textbox").parentElement!;
  const place = () => box().parentElement!;
  return {
    ...view,
    box,
    place,
    onSettle,
    setOpen: (open: boolean) => view.rerender(sheet(open)),
  };
}

describe("EditingSheet", () => {
  it("covers the visible area while open, keeping its content and focus", () => {
    const { box, place, setOpen } = renderSheet();
    act(() => screen.getByRole("textbox").focus());
    expect(box()).not.toHaveAttribute("data-open");

    setOpen(true);
    expect(box()).toHaveAttribute("data-open");
    expect(box().style.top).toBe("120px");
    expect(box().style.height).toBe("500px");
    // Its place keeps its size, so the page behind doesn't move.
    expect(place().style.minHeight).toBe(`${PLACE_HEIGHT}px`);
    expect(screen.getByRole("textbox")).toHaveFocus();

    setOpen(false);
    expect(box()).not.toHaveAttribute("data-open");
    expect(box().style.top).toBe("");
    expect(place().style.minHeight).toBe("");
  });

  it("follows the visible area and calls onSettle once it stops changing", () => {
    const { box, onSettle, setOpen } = renderSheet();
    setOpen(true);
    act(() => vi.advanceTimersByTime(VISIBLE_AREA_SETTLE_MS));
    expect(onSettle).toHaveBeenCalledTimes(1);

    // The keyboard comes up.
    viewport.height = 300;
    act(() => {
      viewport.dispatchEvent(new Event("resize"));
      vi.advanceTimersToNextFrame();
    });
    expect(box().style.height).toBe("300px");
    expect(onSettle).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(VISIBLE_AREA_SETTLE_MS));
    expect(onSettle).toHaveBeenCalledTimes(2);
  });

  it("stops the page scrolling while open", () => {
    const { setOpen } = renderSheet();
    setOpen(true);
    expect(document.documentElement.style.overflow).toBe("hidden");
    setOpen(false);
    expect(document.documentElement.style.overflow).toBe("");
  });
});
