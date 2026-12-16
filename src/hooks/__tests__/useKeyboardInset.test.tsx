import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  KEYBOARD_INSET_PROBE_CLASS,
  KEYBOARD_INSET_SETTLE_MS,
  subscribeVisibleArea,
  useKeyboardOpen,
  useSettledKeyboardOverlap,
} from "../useKeyboardInset";

class FakeVisualViewport extends EventTarget {
  height = 844;
  offsetTop = 0;
  scale = 1;
}

let viewport: FakeVisualViewport;
// What the fixed probe measures: the box fixed elements are laid out
// against, which need not equal `innerHeight`.
let layoutHeight = 844;
let layoutWidth = 390;
const originalRect = HTMLElement.prototype.getBoundingClientRect;
const originalInnerHeight = window.innerHeight;

function probes() {
  return document.querySelectorAll(`.${KEYBOARD_INSET_PROBE_CLASS}`);
}

function setViewport(height: number, offsetTop = 0) {
  viewport.height = height;
  viewport.offsetTop = offsetTop;
}

// The overlap equals the inset unless the page was resized for the keyboard.
function area(inset: number, offsetTop = 0, scale = 1, overlap = inset) {
  return { inset, overlap, offsetTop, scale };
}

function nextFrame() {
  act(() => {
    vi.advanceTimersToNextFrame();
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  viewport = new FakeVisualViewport();
  layoutHeight = 844;
  layoutWidth = 390;
  Object.defineProperty(window, "visualViewport", {
    configurable: true,
    value: viewport,
  });
  HTMLElement.prototype.getBoundingClientRect = function boundingRect() {
    if (this.classList.contains(KEYBOARD_INSET_PROBE_CLASS)) {
      return { width: layoutWidth, height: layoutHeight } as DOMRect;
    }
    return originalRect.call(this);
  };
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  Object.defineProperty(window, "innerHeight", {
    configurable: true,
    value: originalInnerHeight,
  });
  HTMLElement.prototype.getBoundingClientRect = originalRect;
  Object.defineProperty(window, "visualViewport", {
    configurable: true,
    value: undefined,
  });
});

describe("subscribeVisibleArea", () => {
  it("reports the current inset at once, then each change a frame later", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeVisibleArea(listener);
    expect(listener).toHaveBeenLastCalledWith(area(0));

    setViewport(508);
    viewport.dispatchEvent(new Event("resize"));
    expect(listener).toHaveBeenCalledTimes(1);
    nextFrame();
    expect(listener).toHaveBeenLastCalledWith(area(336));

    // Scrolled to the end of the page, the visible area sits at the bottom
    // of the layout viewport.
    setViewport(508, 336);
    viewport.dispatchEvent(new Event("scroll"));
    nextFrame();
    expect(listener).toHaveBeenLastCalledWith(area(336, 336));
    unsubscribe();
  });

  it("measures the keyboard where the page is resized for it", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeVisibleArea(listener);

    // The layout viewport shrinks with the visible area, so the keyboard
    // covers none of the page.
    layoutHeight = 508;
    setViewport(508);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    expect(listener).toHaveBeenLastCalledWith(area(336, 0, 1, 0));

    // Browser chrome showing above the keyboard shrinks both alike.
    layoutHeight = 452;
    setViewport(452);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    expect(listener).toHaveBeenLastCalledWith(area(392, 0, 1, 0));

    layoutHeight = 844;
    setViewport(844);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    expect(listener).toHaveBeenLastCalledWith(area(0));
    unsubscribe();
  });

  it("keeps the full height for a later subscriber", () => {
    const unsubscribeFirst = subscribeVisibleArea(vi.fn());
    unsubscribeFirst();

    // The keyboard is up, and the page resized for it, before the next.
    layoutHeight = 508;
    setViewport(508);
    const listener = vi.fn();
    const unsubscribe = subscribeVisibleArea(listener);
    expect(listener).toHaveBeenLastCalledWith(area(336, 0, 1, 0));
    unsubscribe();
  });

  it("starts over at a new width, as on rotating the phone", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeVisibleArea(listener);

    layoutWidth = 844;
    layoutHeight = 390;
    setViewport(390);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    expect(listener).toHaveBeenLastCalledWith(area(0));
    unsubscribe();
  });

  it("measures from the fixed probe, not innerHeight", () => {
    // Firefox on Android: the fixed box is taller than innerHeight reports
    // while its toolbar is retracting.
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 788,
    });
    layoutHeight = 844;
    setViewport(508);
    const listener = vi.fn();
    const unsubscribe = subscribeVisibleArea(listener);
    expect(listener).toHaveBeenLastCalledWith(area(336));
    unsubscribe();
  });

  it("reads at most once per frame however many events arrive", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeVisibleArea(listener);
    const read = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect");

    setViewport(700);
    viewport.dispatchEvent(new Event("resize"));
    setViewport(600);
    viewport.dispatchEvent(new Event("scroll"));
    setViewport(508);
    viewport.dispatchEvent(new Event("resize"));
    expect(read).not.toHaveBeenCalled();

    nextFrame();
    expect(read).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenLastCalledWith(area(336));
    unsubscribe();
  });

  it("re-reads on touchmove, which iOS momentum scrolling can fire alone", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeVisibleArea(listener);

    setViewport(508, 40);
    window.dispatchEvent(new Event("touchmove"));
    nextFrame();
    expect(listener).toHaveBeenLastCalledWith(area(336, 40));
    unsubscribe();
  });

  it("shares one probe between subscribers and removes it after the last", () => {
    const first = vi.fn();
    const second = vi.fn();
    const unsubscribeFirst = subscribeVisibleArea(first);
    const unsubscribeSecond = subscribeVisibleArea(second);
    expect(probes()).toHaveLength(1);
    expect(probes()[0]).toHaveAttribute("aria-hidden", "true");

    setViewport(500);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    expect(first).toHaveBeenLastCalledWith(area(344));
    expect(second).toHaveBeenLastCalledWith(area(344));

    unsubscribeFirst();
    // Unsubscribing twice does not drop the other subscriber's count.
    unsubscribeFirst();
    expect(probes()).toHaveLength(1);

    unsubscribeSecond();
    expect(probes()).toHaveLength(0);

    // Detached: further events reach nobody and schedule nothing.
    setViewport(400);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    expect(second).toHaveBeenCalledTimes(2);
  });

  it("drops a pending frame when the last subscriber leaves", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeVisibleArea(listener);
    setViewport(508);
    viewport.dispatchEvent(new Event("resize"));
    unsubscribe();
    nextFrame();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("reports pinch zoom and where the visible area sits", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeVisibleArea(listener);

    viewport.scale = 2;
    setViewport(422, 300);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    expect(listener).toHaveBeenLastCalledWith(area(0, 300, 2));

    setViewport(254, 200);
    viewport.dispatchEvent(new Event("scroll"));
    nextFrame();
    expect(listener).toHaveBeenLastCalledWith(area(336, 200, 2));
    unsubscribe();
  });

  it("is 0 with no probe without the visual viewport API", () => {
    Object.defineProperty(window, "visualViewport", {
      configurable: true,
      value: undefined,
    });
    const listener = vi.fn();
    const unsubscribe = subscribeVisibleArea(listener);
    expect(listener).toHaveBeenLastCalledWith(area(0));
    expect(probes()).toHaveLength(0);
    unsubscribe();
  });
});

describe("useSettledKeyboardOverlap", () => {
  it("updates once the overlap has held still, not per frame", () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useSettledKeyboardOverlap();
    });
    const rendersAtRest = renders;

    // A keyboard opening over several frames.
    for (const height of [800, 700, 600, 508]) {
      setViewport(height);
      viewport.dispatchEvent(new Event("resize"));
      nextFrame();
    }
    expect(result.current).toBe(0);
    expect(renders).toBe(rendersAtRest);

    act(() => {
      vi.advanceTimersByTime(KEYBOARD_INSET_SETTLE_MS - 1);
    });
    expect(result.current).toBe(0);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(336);
    expect(renders).toBe(rendersAtRest + 1);
  });

  it("restarts the wait while the overlap keeps changing", () => {
    const { result } = renderHook(() => useSettledKeyboardOverlap());
    setViewport(600);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    act(() => {
      vi.advanceTimersByTime(KEYBOARD_INSET_SETTLE_MS - 20);
    });
    setViewport(508);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    act(() => {
      vi.advanceTimersByTime(KEYBOARD_INSET_SETTLE_MS - 20);
    });
    expect(result.current).toBe(0);
    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(result.current).toBe(336);
  });

  it("does not wait again when the visible area moves but the overlap holds", () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useSettledKeyboardOverlap();
    });
    setViewport(508);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    act(() => {
      vi.advanceTimersByTime(KEYBOARD_INSET_SETTLE_MS);
    });
    expect(result.current).toBe(336);
    const rendersSettled = renders;

    setViewport(508, 40);
    viewport.dispatchEvent(new Event("scroll"));
    nextFrame();
    act(() => {
      vi.advanceTimersByTime(KEYBOARD_INSET_SETTLE_MS);
    });
    expect(result.current).toBe(336);
    expect(renders).toBe(rendersSettled);
  });

  it("is 0 where the page is resized for the keyboard", () => {
    const { result } = renderHook(() => useSettledKeyboardOverlap());
    layoutHeight = 508;
    setViewport(508);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    act(() => {
      vi.advanceTimersByTime(KEYBOARD_INSET_SETTLE_MS);
    });
    expect(result.current).toBe(0);
  });

  it("removes the probe on unmount", () => {
    const { unmount } = renderHook(() => useSettledKeyboardOverlap());
    expect(probes()).toHaveLength(1);
    unmount();
    expect(probes()).toHaveLength(0);
  });
});

describe("useKeyboardOpen", () => {
  it("turns as the keyboard crosses the threshold, without waiting", () => {
    const { result } = renderHook(() => useKeyboardOpen());
    expect(result.current).toBe(false);

    // An address bar collapsing is not a keyboard.
    setViewport(784);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    expect(result.current).toBe(false);

    setViewport(508);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    expect(result.current).toBe(true);

    setViewport(844);
    viewport.dispatchEvent(new Event("resize"));
    nextFrame();
    expect(result.current).toBe(false);
  });
});
