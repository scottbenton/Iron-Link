import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import {
  ReferenceTabs,
  useAppState,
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

describe("setGameLogNotificationCount", () => {
  beforeEach(() => {
    useAppState.getState().resetReference();
  });

  it("keeps the count while another reference tab is open", () => {
    useAppState.getState().setCurrentReferenceTab(ReferenceTabs.Oracles);
    useAppState.getState().setGameLogNotificationCount(3);
    expect(useAppState.getState().gameLogNotificationCount).toBe(3);
  });

  it("clears the count while the Game Log is the open reference tab", () => {
    useAppState.getState().setCurrentReferenceTab(ReferenceTabs.GameLog);
    useAppState.getState().setGameLogNotificationCount(3);
    expect(useAppState.getState().gameLogNotificationCount).toBe(0);
  });
});
