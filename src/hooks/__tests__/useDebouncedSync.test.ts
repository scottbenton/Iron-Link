import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDebouncedSync } from "../useDebouncedSync";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("useDebouncedSync", () => {
  it("keeps the newest change while earlier saves come back, then shows saved values", () => {
    const persist = vi.fn();
    const { result, rerender } = renderHook(
      ({ saved }) => useDebouncedSync(persist, saved),
      { initialProps: { saved: "one" } },
    );

    act(() => result.current[1]("two"));
    act(() => vi.advanceTimersByTime(2000));
    expect(persist).toHaveBeenLastCalledWith("two");

    act(() => result.current[1]("three"));
    rerender({ saved: "two" });
    expect(result.current[0]).toBe("three");
    expect(persist).toHaveBeenLastCalledWith("three");

    rerender({ saved: "three" });
    expect(result.current[0]).toBe("three");

    rerender({ saved: "four" });
    expect(result.current[0]).toBe("four");
    expect(persist).toHaveBeenCalledTimes(2);
  });
});
