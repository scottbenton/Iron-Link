import { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  GameLogDTO,
  GameLogRepository,
  GameLogRows,
} from "../gameLog.repository";

const mocks = vi.hoisted(() => ({
  calls: [] as [string, ...unknown[]][],
  rows: [] as unknown[],
  answers: [] as (unknown[] | Promise<unknown[]>)[],
  count: null as number | null,
  load: (() => {}) as (isCurrent: () => boolean) => void,
  payload: (() => {}) as (payload: unknown) => void,
}));

// A query that records each call made on it and answers with the next of
// `mocks.answers`, or with `mocks.rows` once there are none. An answer given
// as a promise arrives when the test settles it.
vi.mock("lib/supabase.lib", () => ({
  supabase: {
    from: (table: string) => {
      mocks.calls.push(["from", table]);
      const query = {
        then: (resolve: (result: unknown) => void) =>
          Promise.resolve(mocks.answers.shift() ?? mocks.rows).then((data) =>
            resolve({ data, count: mocks.count, error: null, status: 200 }),
          ),
      } as Record<string, unknown>;
      ["select", "eq", "in", "or", "gt", "order", "limit"].forEach((method) => {
        query[method] = (...args: unknown[]) => {
          mocks.calls.push([method, ...args]);
          return query;
        };
      });
      return query;
    },
  },
}));
vi.mock("../_subscriptionManager", () => ({
  createSubscription: (
    _channel: string,
    _table: string,
    _filter: string,
    load: (isCurrent: () => boolean) => void,
    payload: (payload: unknown) => void,
  ) => {
    mocks.load = load;
    mocks.payload = payload;
    return () => {};
  },
}));

afterEach(() => {
  mocks.calls = [];
  mocks.rows = [];
  mocks.answers = [];
  mocks.count = null;
});

function row(id: string, changes: Partial<GameLogDTO> = {}): GameLogDTO {
  return {
    id,
    game_id: "game",
    user_id: "uid",
    character_id: null,
    created_at: "2026-12-22T12:00:00Z",
    guides_only: false,
    type: "message",
    log_data: { message: "<p>Hi</p>" },
    ...changes,
  } as GameLogDTO;
}

// What the listener hands back of the rows shown elsewhere, for the latest
// `listen`.
let onRows = vi.fn();

function listen(
  isGuide: boolean,
  rows: GameLogRows = {},
  shownElsewhere: string[] = [],
) {
  const onLogs = vi.fn();
  onRows = vi.fn();
  GameLogRepository.listenToGameLogs(
    "game",
    isGuide,
    20,
    rows,
    onLogs,
    vi.fn(),
    { ids: () => shownElsewhere, onRows },
  );
  return onLogs;
}

const settle = () => new Promise((resolve) => setTimeout(resolve));

const event = (
  eventType: "INSERT" | "UPDATE" | "DELETE",
  changes: Partial<RealtimePostgresChangesPayload<GameLogDTO>>,
) => mocks.payload({ eventType, errors: null, ...changes });

describe("listenToGameLogs", () => {
  it("reads the game's newest rows, leaving Guide-only rows out for anyone who is not a Guide", async () => {
    mocks.rows = [row("a")];
    const onLogs = listen(false);
    mocks.load(() => true);
    await settle();

    expect(mocks.calls).toEqual([
      ["from", "game_logs"],
      ["select"],
      ["eq", "game_id", "game"],
      ["order", "created_at", { ascending: false }],
      ["limit", 20],
      ["eq", "guides_only", false],
    ]);
    expect(onLogs).toHaveBeenCalledWith({ a: row("a") }, {}, [], true);
  });

  it("drops a read that a newer read, or closing the listener, has replaced", async () => {
    mocks.rows = [row("a")];
    const onLogs = listen(false);
    mocks.load(() => false);
    await settle();

    expect(onLogs).not.toHaveBeenCalled();
  });

  it("reads Guide-only rows for a Guide", async () => {
    listen(true);
    mocks.load(() => true);
    await settle();

    expect(mocks.calls).not.toContainEqual(["eq", "guides_only", false]);
  });

  it("reads only messages, or only one person's entries, when asked", async () => {
    listen(true, { messagesOnly: true });
    mocks.load(() => true);
    await settle();
    expect(mocks.calls).toContainEqual(["eq", "type", "message"]);
    expect(mocks.calls).not.toContainEqual(["eq", "user_id", "me"]);

    mocks.calls = [];
    listen(true, { userId: "me" });
    mocks.load(() => true);
    await settle();
    expect(mocks.calls).toContainEqual(["eq", "user_id", "me"]);
    expect(mocks.calls).not.toContainEqual(["eq", "type", "message"]);
  });

  it("reads again the rows shown elsewhere that a read left out, and hands them back apart from the log's rows", async () => {
    const roll = row("roll", { type: "stat_roll" });
    mocks.answers = [[row("message")], [roll]];
    const onLogs = listen(false, { messagesOnly: true }, ["message", "roll"]);
    mocks.load(() => true);
    await settle();

    expect(mocks.calls.slice(-5)).toEqual([
      ["from", "game_logs"],
      ["select"],
      ["eq", "game_id", "game"],
      ["in", "id", ["roll"]],
      ["eq", "guides_only", false],
    ]);
    expect(onLogs.mock.calls).toEqual([
      [{ message: row("message") }, {}, [], true],
    ]);
    expect(onRows.mock.calls).toEqual([[{ roll }]]);
  });

  it("reads nothing again when the read took in every row shown elsewhere", async () => {
    mocks.rows = [row("a")];
    listen(true, {}, ["a"]);
    mocks.load(() => true);
    await settle();

    expect(mocks.calls.filter(([method]) => method === "from")).toHaveLength(1);
    expect(onRows).not.toHaveBeenCalled();
  });

  it("drops what it reads again once a newer read has started", async () => {
    mocks.answers = [[], [row("roll", { type: "stat_roll" })]];
    let current = true;
    const onLogs = listen(true, { messagesOnly: true }, ["roll"]);
    onLogs.mockImplementation(() => (current = false));
    mocks.load(() => current);
    await settle();

    expect(onRows).not.toHaveBeenCalled();
  });

  it("keeps a row's event over a copy read again before the event arrived", async () => {
    let answer: (rows: unknown[]) => void = () => {};
    mocks.answers = [[], new Promise((resolve) => (answer = resolve))];
    listen(true, { messagesOnly: true }, ["rerolled", "other"]);
    mocks.load(() => true);
    await settle();

    // The roll changes while it is being read again, and its event comes
    // first, so the copy read before it is the older one.
    event("UPDATE", { new: row("rerolled", { type: "stat_roll" }) });
    answer([
      row("rerolled", { type: "stat_roll" }),
      row("other", { type: "stat_roll" }),
    ]);
    await settle();

    expect(onRows.mock.calls).toEqual([
      [{ other: row("other", { type: "stat_roll" }) }],
    ]);
  });

  it("passes on new, changed and deleted rows, dropping Guide-only ones for anyone who is not a Guide", () => {
    const onLogs = listen(false);

    event("INSERT", { new: row("a") });
    event("INSERT", { new: row("secret", { guides_only: true }) });
    event("UPDATE", { new: row("b") });
    event("UPDATE", { new: row("secret", { guides_only: true }) });
    event("DELETE", { old: { id: "c" } });

    expect(onLogs.mock.calls).toEqual([
      [{ a: row("a") }, {}, [], false],
      [{}, { b: row("b") }, [], false],
      [{}, {}, ["c"], false],
    ]);
  });
});

describe("countUnreadGameLogs", () => {
  it("counts other people's rows since a date, without reading them, leaving Guide-only rows out for anyone who is not a Guide", async () => {
    mocks.count = 7;
    const since = new Date("2026-12-22T12:00:00Z");

    await expect(
      GameLogRepository.countUnreadGameLogs("game", false, "me", since),
    ).resolves.toBe(7);
    expect(mocks.calls).toEqual([
      ["from", "game_logs"],
      ["select", "id", { count: "exact", head: true }],
      ["eq", "game_id", "game"],
      // A deleted person's rows have no user_id, and count as someone else's.
      ["or", "user_id.is.null,user_id.neq.me"],
      ["gt", "created_at", "2026-12-22T12:00:00.000Z"],
      ["eq", "guides_only", false],
    ]);
  });

  it("counts from the first row for someone who has never looked, and counts Guide-only rows for a Guide", async () => {
    mocks.count = 3;
    await GameLogRepository.countUnreadGameLogs("game", true, "me", null);

    expect(mocks.calls.map(([method]) => method)).toEqual([
      "from",
      "select",
      "eq",
      "or",
    ]);
  });
});
