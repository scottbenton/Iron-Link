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
  count: null as number | null,
  load: (() => {}) as (isCurrent: () => boolean) => void,
  payload: (() => {}) as (payload: unknown) => void,
}));

// A query that records each call made on it and answers with `mocks.rows`.
vi.mock("lib/supabase.lib", () => ({
  supabase: {
    from: (table: string) => {
      mocks.calls.push(["from", table]);
      const query = {
        then: (resolve: (result: unknown) => void) =>
          Promise.resolve({
            data: mocks.rows,
            count: mocks.count,
            error: null,
            status: 200,
          }).then(resolve),
      } as Record<string, unknown>;
      ["select", "eq", "or", "gt", "order", "limit"].forEach((method) => {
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

function listen(isGuide: boolean, rows: GameLogRows = {}) {
  const onLogs = vi.fn();
  GameLogRepository.listenToGameLogs(
    "game",
    isGuide,
    20,
    rows,
    onLogs,
    vi.fn(),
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
