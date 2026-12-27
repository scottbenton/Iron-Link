import { afterEach, expect, it, vi } from "vitest";

import { RollResult, RollType } from "repositories/shared.types";

import {
  GameLogService,
  IGameLog,
  IStatRoll,
  LogType,
} from "services/gameLog.service";

import { useAppState } from "../appState.store";
import { useGameLogStore } from "../gameLog.store";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

type OnLogs = (
  added: Record<string, IGameLog>,
  changed: Record<string, IGameLog>,
  deleted: string[],
  replace: boolean,
) => void;

function statRoll(id: string): IStatRoll {
  return {
    id,
    logType: LogType.ROLL,
    timestamp: new Date(0),
    gameId: "game",
    characterId: null,
    uid: "uid",
    guidesOnly: false,
    type: RollType.Stat,
    rollLabel: id,
    statKey: "edge",
    action: 3,
    actionTotal: 5,
    challenge1: 4,
    challenge2: 7,
    modifier: 2,
    adds: 0,
    matchedNegativeMomentum: false,
    momentumBurned: null,
    result: RollResult.WeakHit,
  };
}

const shownRollIds = () =>
  useAppState.getState().visibleRolls.map(({ id }) => id);

afterEach(() => {
  vi.restoreAllMocks();
  useAppState.getState().clearAllRolls();
  useGameLogStore.getState().reset();
});

it("takes a deleted log's roll off the recent roll cards", async () => {
  let onLogs: OnLogs = () => {};
  vi.spyOn(GameLogService, "listenToGameLogs").mockImplementation(
    (_gameId, _isGuide, _nLogs, callback) => {
      onLogs = callback;
      return () => {};
    },
  );
  vi.spyOn(GameLogService, "deleteGameLog").mockResolvedValue();
  ["a", "b", "c"].forEach((id) =>
    useAppState.getState().addRoll(id, statRoll(id)),
  );
  useGameLogStore.getState().listenToGameLogs("game", true, 20);

  // Deleted here, from its card or the game log.
  await useGameLogStore.getState().deleteLog("a");
  expect(shownRollIds()).toEqual(["b", "c"]);

  // Deleted by someone else.
  onLogs({}, {}, ["b"], false);
  expect(shownRollIds()).toEqual(["c"]);
});

it("keeps a rerolled roll's mark when momentum is burned on it", async () => {
  const setGameLog = vi
    .spyOn(GameLogService, "setGameLog")
    .mockResolvedValue("a");
  useGameLogStore.setState({
    logs: { a: { ...statRoll("a"), rerolled: true } },
  });

  await useGameLogStore
    .getState()
    .burnMomentumOnLog("a", 8, RollResult.StrongHit);
  expect(setGameLog).toHaveBeenCalledWith(
    "a",
    expect.objectContaining({ momentumBurned: 8, rerolled: true }),
  );
});
