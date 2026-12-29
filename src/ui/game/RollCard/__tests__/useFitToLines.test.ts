import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useFitToLines } from "../useFitToLines";

// jsdom lays nothing out, so the lines the browser would draw are stubbed.
let lines: Partial<DOMRect>[] = [];

// The room's width as the browser would report it, and the browser telling
// the hook that the room changed size, while something observes it.
let roomWidth = 0;
let resizeRoom: (() => void) | undefined;

class FakeResizeObserver {
  constructor(private callback: ResizeObserverCallback) {}
  observe() {
    resizeRoom = () => this.callback([], this as unknown as ResizeObserver);
  }
  unobserve() {}
  disconnect() {
    resizeRoom = undefined;
  }
}

beforeEach(() => {
  Object.defineProperty(Range.prototype, "getClientRects", {
    configurable: true,
    value: () => lines,
  });
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  roomWidth = 300;
  resizeRoom = undefined;
});

afterEach(() => {
  delete (Range.prototype as Partial<Range>).getClientRects;
  vi.unstubAllGlobals();
});

function fit() {
  const content = "Contradicts a previously understood fact or clue";
  const room = document.createElement("div");
  room.getBoundingClientRect = () => ({ width: roomWidth }) as DOMRect;
  const text = document.createElement("span");
  text.textContent = content;
  room.append(text);
  text.style.width = "300px";
  const { unmount } = renderHook(() =>
    useFitToLines({ current: text }, { current: room }, content),
  );
  return { text, unmount };
}

const twoLines = [
  { top: 0, left: 10, right: 172, width: 162 },
  { top: 20, left: 10, right: 165, width: 155 },
];

describe("useFitToLines", () => {
  it("narrows wrapped text to its longest line", () => {
    lines = twoLines;
    expect(fit().text.style.width).toBe("162px");
  });

  it("gives text on one line no width of its own", () => {
    lines = [{ top: 0, left: 10, right: 120, width: 110 }];
    expect(fit().text.style.width).toBe("");
  });

  it("fits the text again when the room changes width", () => {
    lines = twoLines;
    const { text } = fit();
    lines = [
      { top: 0, left: 10, right: 130, width: 120 },
      { top: 20, left: 10, right: 140, width: 130 },
    ];
    roomWidth = 200;
    resizeRoom?.();
    expect(text.style.width).toBe("130px");
  });

  it("stops watching the room once unmounted", () => {
    lines = twoLines;
    const { text, unmount } = fit();
    unmount();
    lines = [{ top: 0, left: 10, right: 120, width: 110 }];
    roomWidth = 200;
    resizeRoom?.();
    expect(resizeRoom).toBeUndefined();
    expect(text.style.width).toBe("162px");
  });
});
