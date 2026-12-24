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
  useAppState.setState({ practiceRolls: false });
  vi.clearAllMocks();
  useGameLogStore.setState(initialLog, true);
  useGameCharactersStore.setState(initialCharacters, true);
  useAppState.getState().clearAllRolls();
});

function rollEdge(adds = 0, practice = false) {
  const { result } = renderHook(() => useRollStatAndAddToLog());
  // Practice goes on after the hook has mounted, as the checkbox does.
  if (practice) act(() => useAppState.setState({ practiceRolls: true }));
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

describe("rolling a stat while practice is on", () => {
  it("saves nothing, shows a practice card with no id and leaves Adds alone", () => {
    const roll = rollEdge(2, true);

    expect(createLog).not.toHaveBeenCalled();
    expect(useAppState.getState().visibleRolls).toEqual([
      { id: undefined, roll, practice: true },
    ]);
    expect(updateCharacterAdds).not.toHaveBeenCalled();
    expect(useAppState.getState().announcement).toMatch(/^Practice roll: Edge/);
  });

  it("rolls as usual off a game", () => {
    session.gameId = undefined;
    const roll = rollEdge(2, true);

    expect(useAppState.getState().visibleRolls).toEqual([
      { id: roll.id, roll },
    ]);
    expect(updateCharacterAdds).toHaveBeenCalledWith("kira", 0);
    expect(useAppState.getState().announcement).toMatch(/^Rolled Edge/);
  });
});
