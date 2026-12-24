import { cleanup, renderHook } from "@testing-library/react";
import { ReactNode, useLayoutEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";

import { useSyncGame } from "../useSyncGame";

const session = vi.hoisted(() => ({ gameId: "game" }));

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("../useGameId", () => ({ useGameIdOptional: () => session.gameId }));
// The game's subscriptions talk to the backend.
vi.mock("stores/assets.store", () => ({ useListenToGameAssets: () => {} }));
vi.mock("stores/game.store", () => ({ useListenToGame: () => {} }));
vi.mock("stores/gameCharacters.store", () => ({
  useListenToGameCharacters: () => {},
}));
vi.mock("stores/gameLog.store", () => ({ useListenToGameLogs: () => {} }));
vi.mock("stores/notes.store", () => ({ useListenToGameNotes: () => {} }));
vi.mock("stores/tracks.store", () => ({ useListenToTracks: () => {} }));

afterEach(() => {
  cleanup();
  session.gameId = "game";
  useAppState.setState({ practiceRolls: false });
});

function practiceRolls() {
  return useAppState.getState().practiceRolls;
}

describe("practice rolls on the game page", () => {
  it("are off when the page opens, on moving to another game and once it closes", () => {
    useAppState.setState({ practiceRolls: true });
    const page = renderHook(() => useSyncGame());
    expect(practiceRolls()).toBe(false);

    useAppState.getState().setPracticeRolls(true);
    page.rerender();
    expect(practiceRolls()).toBe(true);

    session.gameId = "another-game";
    page.rerender();
    expect(practiceRolls()).toBe(false);

    useAppState.getState().setPracticeRolls(true);
    page.unmount();
    expect(practiceRolls()).toBe(false);
  });

  it("are off before another game's page is first painted", () => {
    // A layout effect in the page runs at the same point a paint or a click
    // could first reach it.
    const seen: boolean[] = [];
    const page = renderHook(
      () => {
        const gameId = session.gameId;
        useLayoutEffect(() => {
          seen.push(practiceRolls());
        }, [gameId]);
      },
      { wrapper: GamePage },
    );

    useAppState.getState().setPracticeRolls(true);
    session.gameId = "another-game";
    page.rerender();
    expect(seen).toEqual([false, false]);
  });
});

function GamePage({ children }: { children: ReactNode }) {
  useSyncGame();
  return children;
}
