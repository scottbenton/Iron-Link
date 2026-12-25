import { afterEach, expect, it, vi } from "vitest";

import { GameLogRepository } from "repositories/gameLog.repository";

import {
  GameLogFilter,
  GameLogService,
  IGameLog,
  LogType,
  isInGameLogFilter,
} from "../gameLog.service";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

afterEach(() => {
  vi.restoreAllMocks();
});

it("takes in every entry under All, messages under Chat, and your own under Mine", () => {
  const message = { logType: LogType.MESSAGE, uid: "other" } as IGameLog;
  const myRoll = { logType: LogType.ROLL, uid: "me" } as IGameLog;
  const theirRoll = { logType: LogType.ROLL, uid: "other" } as IGameLog;
  const shown = (filter: GameLogFilter) =>
    [message, myRoll, theirRoll].filter((log) =>
      isInGameLogFilter(log, filter, "me"),
    );

  expect(shown("all")).toEqual([message, myRoll, theirRoll]);
  expect(shown("chat")).toEqual([message]);
  expect(shown("mine")).toEqual([myRoll]);
});

it("asks the repository for the rows each filter shows, and for the rows shown elsewhere", () => {
  const listen = vi
    .spyOn(GameLogRepository, "listenToGameLogs")
    .mockReturnValue(() => {});
  const shownIds = () => ["roll"];
  const rowsFor = (filter: GameLogFilter) => {
    GameLogService.listenToGameLogs(
      "game",
      false,
      20,
      filter,
      "me",
      vi.fn(),
      vi.fn(),
      { ids: shownIds, onLogs: vi.fn() },
    );
    return listen.mock.lastCall?.[3];
  };

  expect(rowsFor("all")).toEqual({});
  expect(rowsFor("chat")).toEqual({ messagesOnly: true });
  expect(rowsFor("mine")).toEqual({ userId: "me" });
  expect(listen.mock.lastCall?.[6]?.ids).toBe(shownIds);
});
