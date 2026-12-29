/**
 * The log keeps its newest entry in view when it first gets a height or its
 * entries grow, unless the reader has scrolled up to read older ones.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

describe("GameLog filters", () => {
  const filters = [
    { value: "all", label: "All" },
    { value: "chat", label: "Chat" },
  ];

  it("offers no filters unless it is given some", () => {
    renderLog();
    expect(
      screen.queryByRole("button", { name: /^Show:/ }),
    ).not.toBeInTheDocument();
  });

  it("names the chosen filter on a menu of them all, and goes back to the newest entry on a switch", async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn();
    render(
      <AnnouncerProvider announce={vi.fn()}>
        <GameLog
          entries={entries}
          filters={filters}
          filter="all"
          onFilterChange={onFilterChange}
        />
      </AnnouncerProvider>,
    );
    const scroller = screen.getByRole("region");
    layOut(scroller, 300);
    scroller.scrollTop = 100;
    fireEvent.scroll(scroller);
    // The open menu watches its own size; this is the log's watcher.
    const resizeLog = resize;

    await user.click(screen.getByRole("button", { name: "Show: All" }));
    expect(
      await screen.findByRole("group", { name: "Filter entries" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("menuitemradio", { name: "All" })).toBeChecked();
    await user.click(screen.getByRole("menuitemradio", { name: "Chat" }));
    expect(onFilterChange).toHaveBeenCalledWith("chat");

    resizeLog();
    expect(scroller.scrollTop).toBe(1000);
  });
});
