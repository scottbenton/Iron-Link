import { describe, expect, it } from "vitest";

import {
  BlockLayout,
  DEFAULT_BLOCK_LAYOUT,
  moveBlock,
  readBlockLayout,
  resolveActiveBlock,
  slotOf,
} from "../blockLayout";

describe("DEFAULT_BLOCK_LAYOUT", () => {
  it("is Notes First: the sheet, the notes, then the reference", () => {
    expect(DEFAULT_BLOCK_LAYOUT).toEqual({
      format: 1,
      start: ["sheet", "assets", "tracks"],
      main: ["notes"],
      end: ["moves", "oracles", "game-log", "second-screen"],
    });
  });
});

describe("readBlockLayout", () => {
  it("reads a layout it wrote", () => {
    const layout = {
      format: 1,
      start: ["sheet"],
      main: ["notes", "game-log"],
      end: ["assets", "tracks", "moves", "oracles", "second-screen"],
    };
    expect(readBlockLayout(layout)).toEqual(layout);
  });

  it("gives the default layout for nothing, or for something that is not a layout", () => {
    expect(readBlockLayout(undefined)).toEqual(DEFAULT_BLOCK_LAYOUT);
    expect(readBlockLayout(null)).toEqual(DEFAULT_BLOCK_LAYOUT);
    expect(readBlockLayout("start")).toEqual(DEFAULT_BLOCK_LAYOUT);
    expect(readBlockLayout({ format: 1, start: "sheet" })).toEqual(
      DEFAULT_BLOCK_LAYOUT,
    );
  });

  it("gives the default layout for a format it does not know", () => {
    expect(readBlockLayout({ ...DEFAULT_BLOCK_LAYOUT, format: 2 })).toEqual(
      DEFAULT_BLOCK_LAYOUT,
    );
  });

  it("ignores a block id it does not know", () => {
    const layout = readBlockLayout({
      ...DEFAULT_BLOCK_LAYOUT,
      end: ["moves", "dice-tray", "oracles", 7, "game-log", "second-screen"],
    });
    expect(layout.end).toEqual([
      "moves",
      "oracles",
      "game-log",
      "second-screen",
    ]);
  });

  it("adds a block the layout does not mention to the end of its default slot", () => {
    const layout = readBlockLayout({
      format: 1,
      start: ["sheet", "assets"],
      main: ["notes"],
      end: ["moves", "oracles", "game-log", "second-screen"],
    });
    expect(layout.start).toEqual(["sheet", "assets", "tracks"]);
  });

  it("keeps a block listed twice in its first place", () => {
    const layout = readBlockLayout({
      format: 1,
      start: ["sheet", "assets", "tracks"],
      main: ["notes", "assets"],
      end: ["moves", "oracles", "game-log", "second-screen", "sheet"],
    });
    expect(layout.start).toEqual(["sheet", "assets", "tracks"]);
    expect(layout.main).toEqual(["notes"]);
    expect(layout.end).toEqual([
      "moves",
      "oracles",
      "game-log",
      "second-screen",
    ]);
  });

  it("keeps a side slot that is empty", () => {
    const layout = readBlockLayout({
      format: 1,
      start: [],
      main: ["notes", "sheet", "assets", "tracks"],
      end: ["moves", "oracles", "game-log", "second-screen"],
    });
    expect(layout.start).toEqual([]);
  });

  it("gives the default layout when the main slot would have no block", () => {
    expect(
      readBlockLayout({
        format: 1,
        start: ["notes", "sheet", "assets", "tracks"],
        main: [],
        end: ["moves", "oracles", "game-log", "second-screen"],
      }),
    ).toEqual(DEFAULT_BLOCK_LAYOUT);
  });

  it("gives the default layout when the main slot holds only Screen", () => {
    // With Second Screen off, main would have nothing to show, and Notes
    // already sits in the end slot.
    expect(
      readBlockLayout({
        format: 1,
        start: ["sheet", "assets", "tracks"],
        main: ["second-screen"],
        end: ["moves", "oracles", "game-log", "notes"],
      }),
    ).toEqual(DEFAULT_BLOCK_LAYOUT);
  });

  it("does not change what it was given", () => {
    const stored = {
      format: 1,
      start: ["sheet", "sheet"],
      main: ["notes"],
      end: [],
    };
    const copy = JSON.parse(JSON.stringify(stored));
    readBlockLayout(stored);
    expect(stored).toEqual(copy);
  });
});

describe("resolveActiveBlock", () => {
  const blocks = [{ id: "moves" as const }, { id: "oracles" as const }];

  it("keeps the block last opened while the slot has it", () => {
    expect(resolveActiveBlock(blocks, "oracles")).toBe("oracles");
  });

  it("falls back to the slot's first block once that block has gone", () => {
    expect(resolveActiveBlock(blocks, "second-screen")).toBe("moves");
    expect(resolveActiveBlock(blocks, undefined)).toBe("moves");
  });

  it("gives nothing for an empty slot", () => {
    expect(resolveActiveBlock([], "moves")).toBeUndefined();
  });
});

describe("moveBlock", () => {
  it("puts a block last in a slot that is not its own", () => {
    expect(moveBlock(DEFAULT_BLOCK_LAYOUT, "game-log", "main")).toEqual({
      format: 1,
      start: ["sheet", "assets", "tracks"],
      main: ["notes", "game-log"],
      end: ["moves", "oracles", "second-screen"],
    });
    expect(moveBlock(DEFAULT_BLOCK_LAYOUT, "game-log", "start").start).toEqual([
      "sheet",
      "assets",
      "tracks",
      "game-log",
    ]);
  });

  it("returns a block to its default place in its own slot", () => {
    const away = moveBlock(DEFAULT_BLOCK_LAYOUT, "game-log", "main");
    expect(moveBlock(away, "game-log", "end")).toEqual(DEFAULT_BLOCK_LAYOUT);
  });

  it("keeps the order of the other blocks", () => {
    const layout: BlockLayout = {
      format: 1,
      start: ["sheet", "assets", "tracks"],
      main: ["notes"],
      end: ["oracles", "moves", "game-log", "second-screen"],
    };
    const moved = moveBlock(layout, "game-log", "main");
    expect(moved.end).toEqual(["oracles", "moves", "second-screen"]);
  });

  it("leaves the layout it was given as it was", () => {
    const before = JSON.stringify(DEFAULT_BLOCK_LAYOUT);
    moveBlock(DEFAULT_BLOCK_LAYOUT, "game-log", "start");
    expect(JSON.stringify(DEFAULT_BLOCK_LAYOUT)).toBe(before);
  });

  it("leaves a block already in the slot where it is", () => {
    const away = moveBlock(DEFAULT_BLOCK_LAYOUT, "game-log", "start");
    expect(moveBlock(away, "game-log", "start")).toBe(away);
  });

  it("does not empty the main slot", () => {
    expect(moveBlock(DEFAULT_BLOCK_LAYOUT, "notes", "end")).toBe(
      DEFAULT_BLOCK_LAYOUT,
    );
  });

  it("does not leave the main slot with only Screen", () => {
    const layout: BlockLayout = {
      format: 1,
      start: ["sheet", "assets", "tracks", "notes"],
      main: ["game-log", "second-screen"],
      end: ["moves", "oracles"],
    };
    expect(moveBlock(layout, "game-log", "end")).toBe(layout);
  });
});

describe("slotOf", () => {
  it("names the slot that holds a block", () => {
    expect(slotOf(DEFAULT_BLOCK_LAYOUT, "game-log")).toBe("end");
    expect(
      slotOf(moveBlock(DEFAULT_BLOCK_LAYOUT, "game-log", "main"), "game-log"),
    ).toBe("main");
  });
});
