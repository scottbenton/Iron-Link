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

function renderSheet(onSettle = vi.fn(), inPlace = false) {
  const sheet = (open: boolean) => (
    <EditingSheet open={open} onSettle={onSettle} inPlace={inPlace}>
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

    // The browser pans over the page: the box follows, and the caret is left
    // where it is.
    viewport.offsetTop = 200;
    act(() => {
      viewport.dispatchEvent(new Event("scroll"));
      vi.advanceTimersToNextFrame();
      vi.advanceTimersByTime(VISIBLE_AREA_SETTLE_MS);
    });
    expect(box().style.top).toBe("200px");
    expect(onSettle).toHaveBeenCalledTimes(2);
  });

  it("covers only the visible part of its place, when in place", () => {
    const { box, place, rerender } = renderSheet(vi.fn(), true);
    // The visible area runs from 120px to 620px.
    function openOver(top: number, bottom: number) {
      place().getBoundingClientRect = () =>
        DOMRect.fromRect({ x: 0, y: top, width: 390, height: bottom - top });
      rerender(
        <EditingSheet open inPlace>
          <input aria-label="Text" />
        </EditingSheet>,
      );
    }

    openOver(200, 900);
    expect(box().style.top).toBe("200px");
    expect(box().style.height).toBe("420px");

    // Too little of the place can be seen: the whole visible area instead.
    rerender(
      <EditingSheet open={false} inPlace>
        <input aria-label="Text" />
      </EditingSheet>,
    );
    openOver(560, 900);
    expect(box().style.top).toBe("120px");
    expect(box().style.height).toBe("500px");
  });

  it("stops the page scrolling while open", () => {
    const { setOpen } = renderSheet();
    setOpen(true);
    expect(document.documentElement.style.overflow).toBe("hidden");
    setOpen(false);
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("lets a drag through only where a box under it can scroll", () => {
    const { box, setOpen } = renderSheet();
    setOpen(true);
    const text = screen.getByRole("textbox");
    // jsdom loads no stylesheets, so the open sheet's own overflow is set
    // here, with the size of its text.
    box().style.overflowY = "auto";
    Object.defineProperties(box(), {
      scrollHeight: { configurable: true, value: 1000 },
      clientHeight: { configurable: true, value: 500 },
    });

    function drag(dy: number) {
      const at = (y: number) => [{ clientX: 0, clientY: y }];
      const start = new Event("touchstart", { bubbles: true });
      Object.defineProperty(start, "touches", { value: at(300) });
      text.dispatchEvent(start);
      const move = new Event("touchmove", { bubbles: true, cancelable: true });
      Object.defineProperty(move, "touches", { value: at(300 + dy) });
      text.dispatchEvent(move);
      return move.defaultPrevented;
    }

    // At the top, the text scrolls on down, and nothing goes further up.
    expect(drag(-40)).toBe(false);
    expect(drag(40)).toBe(true);
    box().scrollTop = 500;
    expect(drag(-40)).toBe(true);
    expect(drag(40)).toBe(false);

    setOpen(false);
    expect(drag(40)).toBe(false);
  });
});
