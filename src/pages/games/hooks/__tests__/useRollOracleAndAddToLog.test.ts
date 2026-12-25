import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";
import { useGameLogStore } from "stores/gameLog.store";

import { RollType } from "repositories/shared.types";

import { IOracleTableRoll, LogType } from "services/gameLog.service";

import { useRollOracleAndAddToLog } from "../useRollOracleAndAddToLog";

const session = vi.hoisted(() => ({ gameId: "game" as string | undefined }));

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("stores/auth.store", () => ({ useUID: () => "me" }));
vi.mock("pages/games/characterSheet/hooks/useCharacterId", () => ({
  useCharacterIdOptional: () => "kira",
}));
vi.mock("pages/games/characterSheet/hooks/useCanEditCharacter", () => ({
  useCanEditCharacter: () => true,
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameIdOptional: () => session.gameId,
}));
vi.mock("hooks/useRollOracle", () => ({
  useRollOracle: () => (): IOracleTableRoll => ({
    id: "spark",
    logType: LogType.ROLL,
    type: RollType.OracleTable,
    rollLabel: "Action",
    timestamp: new Date(0),
    gameId: "fake-game",
    characterId: null,
    uid: "me",
    guidesOnly: false,
    roll: 42,
    result: "Defend",
    oracleId: "oracle_rollable:starforged/core/action",
    match: false,
    cursedDieRoll: null,
    cursedDieAdditiveResult: null,
    wasCursed: null,
  }),
}));

const createLog = vi.fn(() => Promise.resolve("saved"));
const initialLog = useGameLogStore.getState();

beforeEach(() => {
  session.gameId = "game";
  useGameLogStore.setState({ createLog });
});

afterEach(() => {
  cleanup();
  useAppState.setState({ practiceRolls: false });
  vi.clearAllMocks();
  useGameLogStore.setState(initialLog, true);
  useAppState.getState().clearAllRolls();
});

function rollAction(options?: { announce?: boolean }, practice = false) {
  const { result } = renderHook(() => useRollOracleAndAddToLog());
  // Practice goes on after the hook has mounted, as the checkbox does.
  if (practice) act(() => useAppState.setState({ practiceRolls: true }));
  let rolled!: ReturnType<typeof result.current>;
  act(() => {
    rolled = result.current(
      "oracle_rollable:starforged/core/action",
      false,
      options,
    );
  });
  return rolled;
}

describe("rolling an oracle", () => {
  it("saves the roll in a game, shows its card with its id and announces it", () => {
    const { id, result } = rollAction();

    expect(id).toBe("spark");
    expect(result).toMatchObject({ gameId: "game", characterId: "kira" });
    expect(createLog).toHaveBeenCalledWith("spark", result);
    expect(useAppState.getState().visibleRolls).toEqual([
      { id: "spark", roll: result },
    ]);
    expect(useAppState.getState().announcement).toMatch(/^Rolled .*Defend/);
  });

  it("leaves the announcement to a caller that asks", () => {
    useAppState.setState({ announcement: null });
    rollAction({ announce: false });
    expect(useAppState.getState().announcement).toBeNull();
  });

  it("saves nothing off a game, and shows its card with no id", () => {
    session.gameId = undefined;
    const { id, result } = rollAction();

    expect(id).toBeUndefined();
    expect(createLog).not.toHaveBeenCalled();
    expect(useAppState.getState().visibleRolls).toEqual([
      { id: undefined, roll: result },
    ]);
  });
});

describe("rolling an oracle while practice is on", () => {
  it("saves nothing, returns no id and shows a practice card", () => {
    const { id, result } = rollAction({}, true);

    expect(id).toBeUndefined();
    expect(createLog).not.toHaveBeenCalled();
    expect(useAppState.getState().visibleRolls).toEqual([
      { id: undefined, roll: result, practice: true },
    ]);
    expect(useAppState.getState().announcement).toMatch(
      /^Practice roll: .*Defend/,
    );
  });
});
