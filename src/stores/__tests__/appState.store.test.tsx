import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { IGameLogRoll } from "services/gameLog.service";

import {
  useAppState,
  useGameLogOpen,
  useIsActiveRollCardHost,
} from "../appState.store";

describe("useIsActiveRollCardHost", () => {
  beforeEach(() => {
    useAppState.setState({ rollCardHosts: [] });
  });

  it("shows the roll cards in the newest dialog, then back on the page", () => {
    const page = renderHook(() => useIsActiveRollCardHost(true));
    expect(page.result.current).toBe(true);

    const dialog = renderHook(() => useIsActiveRollCardHost());
    page.rerender();
    expect(dialog.result.current).toBe(true);
    expect(page.result.current).toBe(false);

    dialog.unmount();
    page.rerender();
    expect(page.result.current).toBe(true);
  });

  it("keeps the page under a dialog that mounted before it", () => {
    const dialog = renderHook(() => useIsActiveRollCardHost());
    const page = renderHook(() => useIsActiveRollCardHost(true));
    dialog.rerender();
    expect(dialog.result.current).toBe(true);
    expect(page.result.current).toBe(false);
  });
});

describe("the recent roll cards", () => {
  afterEach(() => useAppState.getState().clearAllRolls());

  it("marks a practice roll's card, and only that one", () => {
    const roll = { id: "edge" } as IGameLogRoll;
    useAppState.getState().addRoll("edge", roll);
    useAppState.getState().addRoll(undefined, roll, { practice: true });

    const [saved, practice] = useAppState.getState().visibleRolls;
    expect(saved.practice).toBeFalsy();
    expect(practice).toEqual({ id: undefined, roll, practice: true });
  });
});

describe("the Game Log's unread count", () => {
  beforeEach(() => {
    useAppState.getState().resetGameLogNotificationCount();
    useAppState.setState({ openGameLogs: [] });
  });

  function count() {
    return useAppState.getState().gameLogNotificationCount;
  }

  it("counts while no log is open", () => {
    useAppState.getState().setGameLogNotificationCount(3);
    expect(count()).toBe(3);
  });

  it("clears when a log opens, stays 0 while it is open, and counts again once it closes", () => {
    const log = renderHook(({ open }) => useGameLogOpen(open), {
      initialProps: { open: false },
    });
    useAppState.getState().setGameLogNotificationCount(3);
    expect(count()).toBe(3);

    log.rerender({ open: true });
    expect(count()).toBe(0);
    useAppState.getState().setGameLogNotificationCount(4);
    expect(count()).toBe(0);

    log.rerender({ open: false });
    useAppState.getState().setGameLogNotificationCount(5);
    expect(count()).toBe(5);
  });

  it("stays 0 until every open log has unmounted", () => {
    const first = renderHook(() => useGameLogOpen(true));
    const second = renderHook(() => useGameLogOpen(true));

    first.unmount();
    useAppState.getState().setGameLogNotificationCount(3);
    expect(count()).toBe(0);

    second.unmount();
    useAppState.getState().setGameLogNotificationCount(3);
    expect(count()).toBe(3);
  });
});
