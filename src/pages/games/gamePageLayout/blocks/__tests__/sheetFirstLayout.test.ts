import { describe, expect, it } from "vitest";

import {
  DEFAULT_SHEET_FIRST_LAYOUT,
  SheetFirstLayout,
  moveSheetFirstBlock,
  readSheetFirstLayout,
  sheetFirstSlotOf,
} from "../sheetFirstLayout";

const logInTabs: SheetFirstLayout = {
  format: 1,
  tabs: ["sheet", "assets", "tracks", "legacy", "game-log", "notes"],
  reference: ["moves", "oracles", "second-screen"],
};

describe("DEFAULT_SHEET_FIRST_LAYOUT", () => {
  it("keeps the sheet in the center tabs, Notes last, and the rest in the reference", () => {
    expect(DEFAULT_SHEET_FIRST_LAYOUT).toEqual({
      format: 1,
      tabs: ["sheet", "assets", "tracks", "legacy", "notes"],
      reference: ["moves", "oracles", "game-log", "second-screen"],
    });
  });
});

describe("readSheetFirstLayout", () => {
  it("reads a layout it wrote", () => {
    expect(readSheetFirstLayout(logInTabs)).toEqual(logInTabs);
  });

  it("gives the default layout for nothing or a layout it can't read", () => {
    expect(readSheetFirstLayout(undefined)).toEqual(DEFAULT_SHEET_FIRST_LAYOUT);
    expect(
      readSheetFirstLayout({ format: 2, reference: [], tabs: [] }),
    ).toEqual(DEFAULT_SHEET_FIRST_LAYOUT);
  });

  it("ignores ids it doesn't know and adds blocks it left out", () => {
    expect(
      readSheetFirstLayout({
        format: 1,
        tabs: ["assets", "dice-tray", "notes"],
        reference: ["moves", "tracks"],
      }),
    ).toEqual({
      format: 1,
      tabs: ["assets", "notes", "sheet", "legacy"],
      reference: ["moves", "tracks", "oracles", "game-log", "second-screen"],
    });
  });

  it("gives the default layout when a slot has no block that always shows", () => {
    expect(
      readSheetFirstLayout({
        format: 1,
        tabs: ["sheet", "legacy"],
        reference: [
          "assets",
          "tracks",
          "notes",
          "moves",
          "oracles",
          "game-log",
          "second-screen",
        ],
      }),
    ).toEqual(DEFAULT_SHEET_FIRST_LAYOUT);
  });
});

describe("moveSheetFirstBlock", () => {
  it("moves a block into the center tabs before Notes, and back to its place", () => {
    const moved = moveSheetFirstBlock(
      DEFAULT_SHEET_FIRST_LAYOUT,
      "game-log",
      "tabs",
    );
    expect(moved).toEqual(logInTabs);
    expect(sheetFirstSlotOf(moved, "game-log")).toBe("tabs");
    expect(moveSheetFirstBlock(moved, "game-log", "reference")).toEqual(
      DEFAULT_SHEET_FIRST_LAYOUT,
    );
  });

  it("keeps Notes last in the reference too", () => {
    const notesInReference = moveSheetFirstBlock(
      DEFAULT_SHEET_FIRST_LAYOUT,
      "notes",
      "reference",
    );
    expect(
      moveSheetFirstBlock(notesInReference, "assets", "reference").reference,
    ).toEqual([
      "moves",
      "oracles",
      "game-log",
      "second-screen",
      "assets",
      "notes",
    ]);
  });

  it("does not leave a slot without a block that always shows", () => {
    const onlyMovesLeft: SheetFirstLayout = {
      format: 1,
      tabs: [...DEFAULT_SHEET_FIRST_LAYOUT.tabs, "oracles", "game-log"],
      reference: ["moves", "second-screen"],
    };
    expect(moveSheetFirstBlock(onlyMovesLeft, "moves", "tabs")).toBe(
      onlyMovesLeft,
    );
  });
});
