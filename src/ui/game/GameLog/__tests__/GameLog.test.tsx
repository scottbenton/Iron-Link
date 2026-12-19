/**
 * The log keeps its newest entry in view when it first gets a height or its
 * entries grow, unless the reader has scrolled up to read older ones.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AnnouncerProvider } from "../../../components/Announcer";
import { GameLog, GameLogEntry } from "../GameLog";

const entries: GameLogEntry[] = [
  {
    id: "first",
    kind: "message",
    author: { name: "Robin" },
    timestamp: new Date(2026, 10, 20, 20, 40),
    message: "Watch the door",
  },
  {
    id: "second",
    kind: "message",
    author: { name: "Kira", isYou: true },
    timestamp: new Date(2026, 10, 20, 20, 42),
    message: "On it",
  },
];

let resize: () => void = () => {};
class FakeResizeObserver {
  constructor(callback: ResizeObserverCallback) {
    resize = () => callback([], this as unknown as ResizeObserver);
  }
  observe() {}
  disconnect() {}
}

beforeEach(() => vi.stubGlobal("ResizeObserver", FakeResizeObserver));
afterEach(() => vi.unstubAllGlobals());

// Gives the scroller a layout: 1000px of entries in a log `height` tall.
function layOut(scroller: HTMLElement, height: number) {
  Object.defineProperty(scroller, "scrollHeight", {
    configurable: true,
    value: 1000,
  });
  Object.defineProperty(scroller, "clientHeight", {
    configurable: true,
    value: height,
  });
}

function renderLog() {
  render(
    <AnnouncerProvider announce={vi.fn()}>
      <GameLog entries={entries} />
    </AnnouncerProvider>,
  );
  return screen.getByRole("region");
}

describe("GameLog scrolling", () => {
  it("scrolls to the newest entry once the log has a height", () => {
    const scroller = renderLog();
    layOut(scroller, 300);
    resize();
    expect(scroller.scrollTop).toBe(1000);
    expect(scroller).not.toHaveFocus();
  });

  it("stays where the reader scrolled up to", () => {
    const scroller = renderLog();
    layOut(scroller, 300);
    scroller.scrollTop = 100;
    fireEvent.scroll(scroller);
    resize();
    expect(scroller.scrollTop).toBe(100);
  });
});
