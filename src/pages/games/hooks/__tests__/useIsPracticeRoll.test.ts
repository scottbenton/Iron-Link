import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";

import { useIsPracticeRoll } from "../useIsPracticeRoll";

const session = vi.hoisted(() => ({ gameId: "game" as string | undefined }));

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameIdOptional: () => session.gameId,
}));

afterEach(() => {
  cleanup();
  session.gameId = "game";
  useAppState.setState({ practiceRolls: false });
});

describe("useIsPracticeRoll", () => {
  it("is practice in a game while practice is on", () => {
    useAppState.setState({ practiceRolls: true });
    expect(renderHook(() => useIsPracticeRoll()).result.current).toBe(true);
  });

  it("isn't practice while practice is off", () => {
    expect(renderHook(() => useIsPracticeRoll()).result.current).toBe(false);
  });

  it("isn't practice off a game, such as on the Reference page", () => {
    session.gameId = undefined;
    useAppState.setState({ practiceRolls: true });
    expect(renderHook(() => useIsPracticeRoll()).result.current).toBe(false);
  });
});
