import { afterEach, expect, it, vi } from "vitest";

import { messageReceivedSound } from "lib/audio.lib";

import { RollResult, RollType } from "repositories/shared.types";

import {
  GameLogService,
  IGameLog,
  IMessage,
  IStatRoll,
  LogType,
} from "services/gameLog.service";

import { useAppState } from "../appState.store";
import { useAuthStore } from "../auth.store";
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

function message(id: string, uid: string): IMessage {
  return {
    id,
    logType: LogType.MESSAGE,
    timestamp: new Date(Date.now() + 60_000),
    gameId: "game",
    characterId: null,
    uid,
    guidesOnly: false,
    contents: "<p>Watch the door</p>",
  };
}

const shownRollIds = () =>
  useAppState.getState().visibleRolls.map(({ id }) => id);
const shownRoll = (id: string) =>
  useAppState.getState().visibleRolls.find((shown) => shown.id === id)?.roll;

// Listens to the game's logs with the service stubbed, and returns what the
// service would call with each read and event.
function listen() {
  let onLogs: OnLogs = () => {};
  vi.spyOn(GameLogService, "listenToGameLogs").mockImplementation(((
    ...args: unknown[]
  ) => {
    onLogs = args.find((arg) => typeof arg === "function") as OnLogs;
    return () => {};
  }) as typeof GameLogService.listenToGameLogs);
  useGameLogStore.getState().listenToGameLogs("game", true, 20);
  return (...args: Parameters<OnLogs>) => onLogs(...args);
}

afterEach(() => {
  vi.restoreAllMocks();
  useAppState.getState().clearAllRolls();
  useGameLogStore.getState().setPlaySoundOnLog(false);
  useGameLogStore.getState().reset();
});

it("adds a new entry, reads one more row, and refreshes its roll card", () => {
  const onLogs = listen();
  onLogs({}, {}, [], true);
  useAppState.getState().addRoll("a", { ...statRoll("a"), rollLabel: "Old" });

  onLogs({ a: statRoll("a") }, {}, [], false);

  const state = useGameLogStore.getState();
  expect(Object.keys(state.logs)).toEqual(["a"]);
  expect(state.totalLogsToLoad).toBe(21);
  expect(shownRoll("a")).toEqual(statRoll("a"));
});

it("refreshes a roll card when its roll changes, even when the log has not loaded it", () => {
  const onLogs = listen();
  onLogs({}, {}, [], true);
  useAppState.getState().addRoll("a", statRoll("a"));

  const burned = { ...statRoll("a"), momentumBurned: 6 };
  onLogs({}, { a: burned }, [], false);

  expect(useGameLogStore.getState().logs).toEqual({});
  expect(shownRoll("a")).toEqual(burned);
});

it("asks for 20 more rows to load earlier entries, until a read comes back short", () => {
  const rolls = (n: number) =>
    Object.fromEntries(
      Array.from({ length: n }, (_, i) => [`${i}`, statRoll(`${i}`)]),
    );
  const onLogs = listen();
  onLogs(rolls(20), {}, [], true);
  expect(useGameLogStore.getState().hasHitEndOfList).toBe(false);

  useGameLogStore.getState().loadMoreLogsIfPresent();
  expect(useGameLogStore.getState().totalLogsToLoad).toBe(40);

  // The listener reads 40 rows next, and 22 come back.
  useGameLogStore.getState().listenToGameLogs("game", true, 40);
  onLogs(rolls(22), {}, [], true);
  expect(useGameLogStore.getState().hasHitEndOfList).toBe(true);
});

it("plays the message sound when someone else's message arrives, not for your own", () => {
  const play = vi.spyOn(messageReceivedSound, "play").mockResolvedValue();
  useAuthStore.setState({ uid: "me" });
  useGameLogStore.getState().setPlaySoundOnLog(true);
  const onLogs = listen();
  onLogs({}, {}, [], true);

  onLogs({ mine: message("mine", "me") }, {}, [], false);
  expect(play).not.toHaveBeenCalled();

  onLogs({ theirs: message("theirs", "other") }, {}, [], false);
  expect(play).toHaveBeenCalledOnce();
});

it("burns momentum on a loaded stat roll, saving it with the burn and its new result", async () => {
  const save = vi.spyOn(GameLogService, "setGameLog").mockResolvedValue("a");
  const burned = {
    ...statRoll("a"),
    momentumBurned: 6,
    result: RollResult.StrongHit,
  };
  const { burnMomentumOnLog } = useGameLogStore.getState();
  const onLogs = listen();

  onLogs({ a: statRoll("a") }, {}, [], true);
  await burnMomentumOnLog("a", 6, RollResult.StrongHit);
  expect(save).toHaveBeenLastCalledWith("a", burned);
});

it("takes a deleted log's roll off the recent roll cards", async () => {
  let onLogs: OnLogs = () => {};
  vi.spyOn(GameLogService, "listenToGameLogs").mockImplementation(
    (_gameId, _isGuide, _nLogs, _filter, _uid, callback) => {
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
