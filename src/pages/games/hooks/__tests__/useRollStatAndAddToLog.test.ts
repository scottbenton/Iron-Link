import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";
import { useGameLogStore } from "stores/gameLog.store";

import { IStatRoll } from "services/gameLog.service";

import { useRollStatAndAddToLog } from "../useRollStatAndAddToLog";

const session = vi.hoisted(() => ({ gameId: "game" as string | undefined }));

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("stores/auth.store", () => ({ useUID: () => "me" }));
vi.mock("pages/games/characterSheet/hooks/useCharacterId", () => ({
  useCharacterIdOptional: () => "kira",
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameIdOptional: () => session.gameId,
}));

const createLog = vi.fn(() => Promise.resolve("saved"));
const updateCharacterAdds = vi.fn(() => Promise.resolve());

const initialLog = useGameLogStore.getState();
const initialCharacters = useGameCharactersStore.getState();

beforeEach(() => {
  session.gameId = "game";
  useGameLogStore.setState({ createLog });
  useGameCharactersStore.setState({ updateCharacterAdds });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  useGameLogStore.setState(initialLog, true);
  useGameCharactersStore.setState(initialCharacters, true);
  useAppState.getState().clearAllRolls();
});

function rollEdge(adds = 0) {
  const { result } = renderHook(() => useRollStatAndAddToLog());
  let roll!: IStatRoll;
  act(() => {
    roll = result.current({
      statId: "edge",
      statLabel: "Edge",
      statModifier: 2,
      momentum: 2,
      adds,
    });
  });
  return roll;
}

describe("rolling a stat", () => {
  it("saves the roll in a game, shows its card with its id and announces it", () => {
    const roll = rollEdge();

    expect(createLog).toHaveBeenCalledWith(roll.id, roll);
    expect(useAppState.getState().visibleRolls).toEqual([
      { id: roll.id, roll },
    ]);
    expect(useAppState.getState().announcement).toMatch(/^Rolled Edge/);
  });

  it("sets the character's Adds back to 0 once a roll uses them", () => {
    rollEdge(0);
    expect(updateCharacterAdds).not.toHaveBeenCalled();

    rollEdge(2);
    expect(updateCharacterAdds).toHaveBeenCalledWith("kira", 0);
  });

  it("saves nothing off a game", () => {
    session.gameId = undefined;
    const roll = rollEdge();

    expect(createLog).not.toHaveBeenCalled();
    expect(useAppState.getState().visibleRolls).toEqual([
      { id: roll.id, roll },
    ]);
  });
});
