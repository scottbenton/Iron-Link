import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GameLogEntry } from "ui/game/GameLog";

import { useAppState } from "stores/appState.store";

import {
  OTHERS_ENTRY_ANNOUNCE_DELAY_MS,
  useAnnounceOthersEntries,
} from "../useAnnounceOthersEntries";

function entry(id: string, minute: number, isYou = false): GameLogEntry {
  return {
    id,
    kind: "message",
    message: id,
    author: { name: isYou ? "Me" : "Robin", isYou },
    timestamp: new Date(2026, 10, 20, 20, minute),
  };
}

function renderLog(entries: GameLogEntry[], open = true) {
  return renderHook(
    (props: { entries: GameLogEntry[]; open: boolean }) =>
      useAnnounceOthersEntries(props.entries, {
        open: props.open,
        loaded: true,
        describe: (item) => `${item.author.name}: ${item.id}`,
      }),
    { initialProps: { entries, open } },
  );
}

function announced() {
  return useAppState.getState().announcement;
}

beforeEach(() => {
  vi.useFakeTimers();
  useAppState.setState({ announcement: "" });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useAnnounceOthersEntries", () => {
  it("reads only the latest of a burst from someone else", () => {
    const first = entry("first", 1);
    const { rerender } = renderLog([first]);
    expect(announced()).toBe("");

    rerender({ entries: [first, entry("a", 2)], open: true });
    rerender({ entries: [first, entry("a", 2), entry("b", 3)], open: true });
    act(() => vi.advanceTimersByTime(OTHERS_ENTRY_ANNOUNCE_DELAY_MS));
    expect(announced()).toBe("Robin: b");
  });

  it("starts over on a switch of filter, dropping an entry still waiting, so neither list is read as new", () => {
    const first = entry("first", 1);
    const { rerender } = renderHook(
      (props: { entries: GameLogEntry[]; loaded: boolean; filter: string }) =>
        useAnnounceOthersEntries(props.entries, {
          open: true,
          loaded: props.loaded,
          filter: props.filter,
          describe: (item) => `${item.author.name}: ${item.id}`,
        }),
      { initialProps: { entries: [first], loaded: true, filter: "chat" } },
    );

    // Someone else's entry arrives and waits to be read, then a switch.
    rerender({
      entries: [first, entry("waiting", 2)],
      loaded: true,
      filter: "chat",
    });
    rerender({ entries: [], loaded: false, filter: "all" });
    rerender({
      entries: [first, entry("roll", 2)],
      loaded: true,
      filter: "all",
    });
    act(() => vi.advanceTimersByTime(OTHERS_ENTRY_ANNOUNCE_DELAY_MS));
    expect(announced()).toBe("");
  });

  it("leaves out the person's own entries, earlier ones and a hidden log", () => {
    const first = entry("first", 5);
    const { rerender } = renderLog([first]);

    rerender({ entries: [first, entry("mine", 6, true)], open: true });
    rerender({
      entries: [entry("earlier", 1), first, entry("mine", 6, true)],
      open: true,
    });
    rerender({
      entries: [first, entry("mine", 6, true), entry("hidden", 7)],
      open: false,
    });
    act(() => vi.advanceTimersByTime(OTHERS_ENTRY_ANNOUNCE_DELAY_MS));
    expect(announced()).toBe("");
  });
});
