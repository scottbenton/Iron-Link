import { afterEach, describe, expect, it, vi } from "vitest";

import { getVerticalScroller, scrollBackInPlace } from "../scrollInPlace.lib";

interface BoxOptions {
  overflowY?: string;
  position?: string;
  // How much taller than the box its content is.
  scrolls?: number;
}

const HEIGHT = 500;

// jsdom lays nothing out, so a box's sizes are given to it.
function size(box: HTMLElement, scrolls: number) {
  Object.defineProperty(box, "clientHeight", {
    configurable: true,
    value: HEIGHT,
  });
  Object.defineProperty(box, "scrollHeight", {
    configurable: true,
    value: HEIGHT + scrolls,
  });
}

// Boxes inside one another, outermost first, with the text in the last.
function nest(...boxes: BoxOptions[]) {
  let parent: HTMLElement = document.body;
  const elements = boxes.map(({ overflowY, position, scrolls = 0 }) => {
    const box = document.createElement("div");
    if (overflowY) box.style.overflowY = overflowY;
    if (position) box.style.position = position;
    size(box, scrolls);
    parent.append(box);
    parent = box;
    return box;
  });
  const text = document.createElement("p");
  parent.append(text);
  return { text, boxes: elements };
}

function setPage(scrolls: number) {
  Object.defineProperty(document, "scrollingElement", {
    configurable: true,
    value: document.documentElement,
  });
  size(document.documentElement, scrolls);
  document.documentElement.scrollTop = 0;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe("getVerticalScroller", () => {
  it("finds the nearest box with somewhere to scroll to", () => {
    setPage(100);
    const { text, boxes } = nest(
      { overflowY: "auto", scrolls: 300 },
      { overflowY: "auto", scrolls: 200 },
      // Scrolls sideways, which makes it auto both ways, off by a rounding.
      { overflowY: "auto", scrolls: 1 },
      { scrolls: 400 },
    );
    expect(getVerticalScroller(text)).toBe(boxes[1]);
  });

  it("falls back to the document where it scrolls", () => {
    const { text } = nest({ overflowY: "auto" });
    setPage(100);
    expect(getVerticalScroller(text)).toBe(document.documentElement);
    setPage(0);
    expect(getVerticalScroller(text)).toBeNull();
  });

  it("stops at a fixed box, which the document doesn't move", () => {
    setPage(100);
    const { text } = nest({ position: "fixed" });
    expect(getVerticalScroller(text)).toBeNull();
  });
});

describe("scrollBackInPlace", () => {
  it("scrolls by as much as the layout moved the text", () => {
    setPage(0);
    const { text, boxes } = nest({ overflowY: "auto", scrolls: 900 });
    boxes[0].scrollTop = 40;
    vi.spyOn(text, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 250),
    );
    scrollBackInPlace(text, 100);
    expect(boxes[0].scrollTop).toBe(190);
  });

  it("leaves the page alone when the text's own scroller runs out", () => {
    setPage(107);
    const { text } = nest({ overflowY: "auto", scrolls: 10 });
    // Still out of place, however far the box has scrolled.
    vi.spyOn(text, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 250),
    );
    scrollBackInPlace(text, 100);
    expect(document.documentElement.scrollTop).toBe(0);
  });
});
