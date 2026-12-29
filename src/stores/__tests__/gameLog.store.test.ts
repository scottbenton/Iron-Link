import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { messageReceivedSound } from "lib/audio.lib";

import { GameType } from "repositories/game.repository";
import { RollResult, RollType } from "repositories/shared.types";

import { IGame } from "services/game.service";
import {
  GameLogFilter,
  GameLogService,
  IGameLog,
  IMessage,
  IStatRoll,
  LogType,
} from "services/gameLog.service";

import { useAppState } from "../appState.store";
import { useAuthStore } from "../auth.store";
import { GamePermission, useGameStore } from "../game.store";
import {
  gameLogFiltersLocalStorageKey,
  useGameLogFilter,
  useGameLogFilterChoices,
  useGameLogStore,
  useListenToGameLogs,
} from "../gameLog.store";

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
function listen(filter: GameLogFilter = "all") {
  let onLogs: OnLogs = () => {};
  vi.spyOn(GameLogService, "listenToGameLogs").mockImplementation(((
    ...args: unknown[]
  ) => {
    onLogs = args.find((arg) => typeof arg === "function") as OnLogs;
    return () => {};
  }) as typeof GameLogService.listenToGameLogs);
  useGameLogStore.getState().listenToGameLogs("game", true, 20, filter);
  return (...args: Parameters<OnLogs>) => onLogs(...args);
}

afterEach(() => {
  vi.restoreAllMocks();
  useAppState.getState().clearAllRolls();
  useGameLogStore.getState().setPlaySoundOnLog(false);
  useGameLogStore.getState().reset();
  useGameLogStore.setState({ filters: {} });
  localStorage.removeItem(gameLogFiltersLocalStorageKey);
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

it("has the listener read this game's roll cards again, and refreshes them without touching the log", () => {
  const read = vi
    .spyOn(GameLogService, "listenToGameLogs")
    .mockReturnValue(() => {});
  useGameLogStore.getState().listenToGameLogs("game", true, 20, "chat");
  const lastLoaded = useGameLogStore.getState().lastLoadedLogsDate;
  // A roll made off a game has no log id, so there is no row to read, and a
  // card from another game has no row in this one.
  useAppState.getState().addRoll("a", statRoll("a"));
  useAppState.getState().addRoll(undefined, statRoll("offGame"));
  useAppState.getState().addRoll("b", { ...statRoll("b"), gameId: "another" });

  const shownElsewhere = read.mock.lastCall?.[7] as Parameters<
    typeof GameLogService.listenToGameLogs
  >[7];
  expect(shownElsewhere.ids()).toEqual(["a"]);

  const rerolled = { ...statRoll("a"), challenge1: 9 };
  shownElsewhere.onLogs({ a: rerolled });
  expect(shownRoll("a")).toEqual(rerolled);
  expect(useGameLogStore.getState().logs).toEqual({});
  expect(useGameLogStore.getState().lastLoadedLogsDate).toBe(lastLoaded);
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
  useGameLogStore.getState().listenToGameLogs("game", true, 40, "all");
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

it("burns momentum on the loaded roll, or on its card's copy when the log has not loaded it", async () => {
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

  onLogs({}, {}, [], true);
  await burnMomentumOnLog("a", 6, RollResult.StrongHit, statRoll("a"));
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
  useGameLogStore.getState().listenToGameLogs("game", true, 20, "all");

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

describe("filters", () => {
  it("keeps an arriving entry the filter hides out of the log, and still refreshes its roll card", () => {
    useAuthStore.setState({ uid: "me" });
    const onLogs = listen("chat");
    onLogs({}, {}, [], true);
    useAppState.getState().addRoll("a", { ...statRoll("a"), rollLabel: "Old" });

    onLogs({ a: statRoll("a") }, {}, [], false);
    expect(useGameLogStore.getState().logs).toEqual({});
    expect(useGameLogStore.getState().totalLogsToLoad).toBe(20);
    expect(shownRoll("a")).toEqual(statRoll("a"));

    onLogs({ m: message("m", "other") }, {}, [], false);
    expect(Object.keys(useGameLogStore.getState().logs)).toEqual(["m"]);
    expect(useGameLogStore.getState().totalLogsToLoad).toBe(21);
  });

  it("keeps a game's choice on this device and across a reset, and starts its list over at the newest 20", () => {
    const onLogs = listen();
    onLogs({ a: statRoll("a") }, {}, [], true);
    // As if Load Earlier Entries had run.
    useGameLogStore.setState({ totalLogsToLoad: 40 });

    // The filter already shown leaves the list as it is.
    useGameLogStore.getState().setFilter("game", "all");
    expect(useGameLogStore.getState().totalLogsToLoad).toBe(40);

    useGameLogStore.getState().setFilter("game", "mine");
    expect(useGameLogStore.getState()).toMatchObject({
      filters: { game: "mine" },
      logs: {},
      loading: true,
      hasHitEndOfList: false,
      totalLogsToLoad: 20,
    });
    expect(localStorage.getItem(gameLogFiltersLocalStorageKey)).toBe(
      '{"game":"mine"}',
    );

    useGameLogStore.getState().reset();
    expect(useGameLogStore.getState().filters).toEqual({ game: "mine" });
  });

  it("starts with the choices this device kept, ignoring anything that is not a filter", async () => {
    const startWith = async (stored: string) => {
      localStorage.setItem(gameLogFiltersLocalStorageKey, stored);
      vi.resetModules();
      const { useGameLogStore: freshStore } = await import("../gameLog.store");
      return freshStore.getState().filters;
    };

    expect(await startWith('{"game":"chat","old":"rolls","odd":null}')).toEqual(
      { game: "chat" },
    );
    expect(await startWith("null")).toEqual({});
    expect(await startWith('["chat"]')).toEqual({});
  });

  it("records how many entries a switch's first read found, once, until the log forgets it", () => {
    const onLogs = listen("chat");
    useGameLogStore.getState().setFilter("game", "chat");
    expect(useGameLogStore.getState().filterSwitch).toEqual({ filter: "chat" });

    onLogs({ m: message("m", "other") }, {}, [], true);
    onLogs({ m: message("m", "other"), n: message("n", "me") }, {}, [], true);

    expect(useGameLogStore.getState().filterSwitch).toEqual({
      filter: "chat",
      count: 1,
    });

    useGameLogStore.getState().forgetFilterSwitch();
    expect(useGameLogStore.getState().filterSwitch).toBe(null);
  });

  it("reads the game's chosen filter, and the new one's newest 20 entries on a switch", () => {
    useGameStore.setState({
      loading: false,
      gamePermissions: GamePermission.Guide,
    });
    useGameLogStore.setState({ filters: { game: "chat" } });
    const read = vi
      .spyOn(GameLogService, "listenToGameLogs")
      .mockReturnValue(() => {});
    // The game, Guide, how many rows, and the filter.
    const lastRead = () => read.mock.lastCall?.slice(0, 4);

    renderHook(() => useListenToGameLogs("game"));
    expect(lastRead()).toEqual(["game", true, 20, "chat"]);

    act(() => useGameLogStore.getState().setFilter("game", "all"));
    expect(read).toHaveBeenCalledTimes(2);
    expect(lastRead()).toEqual(["game", true, 20, "all"]);
  });

  it("offers no Mine in a solo game, and reads a Mine chosen before as All until the game is co-op again", () => {
    useGameStore.setState({
      loading: false,
      gamePermissions: GamePermission.Guide,
      game: { gameType: GameType.Solo } as IGame,
    });
    useGameLogStore.setState({ filters: { game: "mine" } });
    const read = vi
      .spyOn(GameLogService, "listenToGameLogs")
      .mockReturnValue(() => {});
    const choice = renderHook(() => ({
      choices: useGameLogFilterChoices(),
      filter: useGameLogFilter("game"),
    }));
    const listener = renderHook(() => useListenToGameLogs("game"));

    expect(choice.result.current).toEqual({
      choices: ["all", "chat"],
      filter: "all",
    });
    expect(read.mock.lastCall?.[3]).toBe("all");

    act(() =>
      useGameStore.setState({ game: { gameType: GameType.Coop } as IGame }),
    );
    expect(choice.result.current).toEqual({
      choices: ["all", "chat", "mine"],
      filter: "mine",
    });
    expect(read.mock.lastCall?.[3]).toBe("mine");

    // The file's afterEach clears the filters and the stubbed read before
    // React's cleanup, which would rerun a mounted listener against Supabase.
    listener.unmount();
    choice.unmount();
  });

  it("leaves the list and the stored Mine alone when All, the filter a solo game shows for it, is chosen", () => {
    useGameStore.setState({ game: { gameType: GameType.Solo } as IGame });
    localStorage.setItem(gameLogFiltersLocalStorageKey, '{"game":"mine"}');
    useGameLogStore.setState({
      filters: { game: "mine" },
      logs: { a: statRoll("a") },
      loading: false,
    });

    useGameLogStore.getState().setFilter("game", "all");

    expect(useGameLogStore.getState()).toMatchObject({
      filters: { game: "mine" },
      logs: { a: statRoll("a") },
      loading: false,
      filterSwitch: null,
    });
    expect(localStorage.getItem(gameLogFiltersLocalStorageKey)).toBe(
      '{"game":"mine"}',
    );
    useGameStore.setState({ game: null });
  });
});

describe("unread count", () => {
  // A co-op game this person is a player in, with the count query stubbed.
  function inCoopGame(counts: number[] = [7]) {
    useAuthStore.setState({ uid: "me" });
    useAppState.setState({ gameLogNotificationCount: 0, openGameLogs: [] });
    useGameStore.setState({
      gameId: "game",
      game: { gameType: GameType.Coop } as IGame,
      gamePermissions: GamePermission.Player,
    });
    const count = vi.spyOn(GameLogService, "countUnreadGameLogs");
    counts.forEach((n) => count.mockResolvedValueOnce(n));
    return count;
  }
  const unread = () => useAppState.getState().gameLogNotificationCount;
  const settle = () => new Promise((resolve) => setTimeout(resolve));

  it("counts other people's entries since the last look with a query of its own, after a read and when the last look changes", async () => {
    const count = inCoopGame([7, 2]);
    const onLogs = listen("chat");

    onLogs({}, {}, [], true);
    await settle();
    expect(count).toHaveBeenLastCalledWith("game", false, "me", null);
    expect(unread()).toBe(7);

    const lastLook = new Date("2026-12-22T12:00:00Z");
    useGameLogStore.getState().setLastViewedLogsDate(lastLook);
    await settle();
    expect(count).toHaveBeenLastCalledWith("game", false, "me", lastLook);
    expect(unread()).toBe(2);
  });

  it("counts again when someone else's entry arrives that the filter hides, but not for your own", () => {
    const count = inCoopGame([1, 2]);
    const onLogs = listen("chat");

    onLogs({ mine: { ...statRoll("mine"), uid: "me" } }, {}, [], false);
    expect(count).not.toHaveBeenCalled();

    onLogs({ theirs: { ...statRoll("theirs"), uid: "other" } }, {}, [], false);
    expect(count).toHaveBeenCalledOnce();
  });

  it("counts again after any entry is deleted, whether the filter shows it or not", () => {
    const count = inCoopGame();
    const onLogs = listen("chat");

    onLogs({}, {}, ["hidden"], false);

    expect(count).toHaveBeenCalledOnce();
  });

  it("drops a count that answers after the log has reset or the person has moved to another game", async () => {
    inCoopGame();
    const answers: ((count: number) => void)[] = [];
    vi.mocked(GameLogService.countUnreadGameLogs)
      .mockReset()
      .mockImplementation(
        () => new Promise((resolve) => answers.push(resolve)),
      );

    // Left and back in the same game: the log reset in between.
    useGameLogStore.getState().setLastViewedLogsDate(new Date(1));
    useGameLogStore.getState().reset();
    answers[0](9);
    await settle();
    expect(unread()).toBe(0);

    // Another game is the current one when the answer comes.
    useGameLogStore.getState().setLastViewedLogsDate(new Date(2));
    useGameStore.setState({ gameId: "another" });
    answers[1](8);
    await settle();
    expect(unread()).toBe(0);
  });

  it("shows only the newest count when two answers cross", async () => {
    inCoopGame();
    let answerFirst: (count: number) => void = () => {};
    vi.mocked(GameLogService.countUnreadGameLogs)
      .mockReset()
      .mockReturnValueOnce(new Promise((resolve) => (answerFirst = resolve)))
      .mockResolvedValueOnce(4);

    useGameLogStore.getState().setLastViewedLogsDate(new Date(1));
    useGameLogStore.getState().setLastViewedLogsDate(new Date(2));
    await settle();
    answerFirst(9);
    await settle();

    expect(unread()).toBe(4);
  });

  it("drops a count asked before the person looked at the log, when it answers after the log closed", async () => {
    inCoopGame();
    let answer: (count: number) => void = () => {};
    vi.mocked(GameLogService.countUnreadGameLogs)
      .mockReset()
      .mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    vi.spyOn(GameLogService, "updateLastSeenLogDate").mockResolvedValue();

    useGameLogStore.getState().setLastViewedLogsDate(new Date(1));
    useAppState.getState().addOpenGameLog("log");
    await useGameLogStore.getState().updateLastSeenLogDate("game", "me");
    useAppState.getState().removeOpenGameLog("log");
    answer(9);
    await settle();

    expect(unread()).toBe(0);
  });

  it("asks nothing before the game itself has loaded, since it may be solo", () => {
    const count = inCoopGame();
    useGameStore.setState({ game: null });

    // The game's players can arrive first, with the person's last look.
    useGameLogStore.getState().setLastViewedLogsDate(new Date(1));

    expect(count).not.toHaveBeenCalled();
  });

  it("asks nothing while a Game Log is open, or in a solo game", () => {
    const count = inCoopGame();
    useAppState.getState().addOpenGameLog("log");
    useGameLogStore.getState().setLastViewedLogsDate(new Date(1));
    useAppState.getState().removeOpenGameLog("log");

    useGameStore.setState({ game: { gameType: GameType.Solo } as IGame });
    useGameLogStore.getState().setLastViewedLogsDate(new Date(2));

    expect(count).not.toHaveBeenCalled();
  });
});
