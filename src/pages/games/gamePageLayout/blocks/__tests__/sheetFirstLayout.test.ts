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
  reference: ["moves", "oracles", "second-screen"],
  tabs: ["game-log"],
};

describe("DEFAULT_SHEET_FIRST_LAYOUT", () => {
  it("keeps every block in the reference", () => {
    expect(DEFAULT_SHEET_FIRST_LAYOUT).toEqual({
      format: 1,
      reference: ["moves", "oracles", "game-log", "second-screen"],
      tabs: [],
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

  it("keeps only the reference's blocks, adding any it left out", () => {
    expect(
      readSheetFirstLayout({
        format: 1,
        reference: ["moves", "notes"],
        tabs: ["game-log", "assets"],
      }),
    ).toEqual({
      format: 1,
      reference: ["moves", "oracles", "second-screen"],
      tabs: ["game-log"],
    });
  });

  it("gives the default layout when the reference holds only Screen", () => {
    expect(
      readSheetFirstLayout({
        format: 1,
        reference: ["second-screen"],
        tabs: ["moves", "oracles", "game-log"],
      }),
    ).toEqual(DEFAULT_SHEET_FIRST_LAYOUT);
  });
});

describe("moveSheetFirstBlock", () => {
  it("moves a block to the center tabs and back to its place", () => {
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

  it("does not leave the reference with only Screen", () => {
    const onlyMovesLeft: SheetFirstLayout = {
      format: 1,
      reference: ["moves", "second-screen"],
      tabs: ["oracles", "game-log"],
    };
    expect(moveSheetFirstBlock(onlyMovesLeft, "moves", "tabs")).toBe(
      onlyMovesLeft,
    );
  });
});
