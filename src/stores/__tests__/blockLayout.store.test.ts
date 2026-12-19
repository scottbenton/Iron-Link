import { beforeEach, describe, expect, it } from "vitest";

import {
  BlockLayout,
  DEFAULT_BLOCK_LAYOUT,
} from "pages/games/gamePageLayout/blocks/blockLayout";
import {
  DEFAULT_SHEET_FIRST_LAYOUT,
  SheetFirstLayout,
} from "pages/games/gamePageLayout/blocks/sheetFirstLayout";

import {
  blockLayoutLocalStorageKey,
  useBlockLayoutStore,
} from "../blockLayout.store";

// The layouts are this device's, under their own key, so an older build
// never reads them and the game page's existing saved widths are untouched.

const movedLayout: BlockLayout = {
  format: 1 as const,
  start: ["sheet", "tracks"],
  main: ["notes", "game-log"],
  end: ["moves", "oracles", "assets", "second-screen"],
};

const logInTabs: SheetFirstLayout = {
  format: 1,
  tabs: ["sheet", "assets", "tracks", "legacy", "game-log", "notes"],
  reference: ["moves", "oracles", "second-screen"],
};

function storedState() {
  return JSON.parse(localStorage.getItem(blockLayoutLocalStorageKey) ?? "null");
}

beforeEach(() => {
  localStorage.clear();
  useBlockLayoutStore.setState({
    layout: DEFAULT_BLOCK_LAYOUT,
    sheetFirstLayout: DEFAULT_SHEET_FIRST_LAYOUT,
    openBlocks: { start: "sheet", main: "notes", end: "moves" },
  });
});

describe("useBlockLayoutStore", () => {
  it("starts on the default layout, each slot on its first block", () => {
    const state = useBlockLayoutStore.getState();
    expect(state.layout).toEqual(DEFAULT_BLOCK_LAYOUT);
    expect(state.openBlocks).toEqual({
      start: "sheet",
      main: "notes",
      end: "moves",
    });
  });

  it("saves both layouts under its own key, with the format", () => {
    useBlockLayoutStore.getState().setLayout(movedLayout);
    useBlockLayoutStore.getState().setSheetFirstLayout(logInTabs);
    expect(useBlockLayoutStore.getState().layout).toEqual(movedLayout);
    expect(storedState()).toEqual({
      state: { layout: movedLayout, sheetFirstLayout: logInTabs },
      version: 0,
    });
  });

  it("leaves the game page's own saved settings alone", () => {
    localStorage.setItem(
      "iron-link-game-page-layout",
      JSON.stringify({ state: { sheetWidth: 400 }, version: 0 }),
    );
    useBlockLayoutStore.getState().setLayout(movedLayout);
    expect(localStorage.getItem("iron-link-game-page-layout")).toBe(
      JSON.stringify({ state: { sheetWidth: 400 }, version: 0 }),
    );
  });

  it("reads a stored layout back", async () => {
    localStorage.setItem(
      blockLayoutLocalStorageKey,
      JSON.stringify({ state: { layout: movedLayout }, version: 0 }),
    );
    await useBlockLayoutStore.persist.rehydrate();
    expect(useBlockLayoutStore.getState().layout).toEqual(movedLayout);
  });

  it("reads a stored Sheet First layout back, or the default without one", async () => {
    localStorage.setItem(
      blockLayoutLocalStorageKey,
      JSON.stringify({
        state: { layout: movedLayout, sheetFirstLayout: logInTabs },
        version: 0,
      }),
    );
    await useBlockLayoutStore.persist.rehydrate();
    expect(useBlockLayoutStore.getState().sheetFirstLayout).toEqual(logInTabs);

    localStorage.setItem(
      blockLayoutLocalStorageKey,
      JSON.stringify({ state: { layout: movedLayout }, version: 0 }),
    );
    await useBlockLayoutStore.persist.rehydrate();
    expect(useBlockLayoutStore.getState().sheetFirstLayout).toEqual(
      DEFAULT_SHEET_FIRST_LAYOUT,
    );
  });

  it("repairs a stored layout as the reading rules say", async () => {
    localStorage.setItem(
      blockLayoutLocalStorageKey,
      JSON.stringify({
        state: {
          layout: {
            format: 1,
            start: ["sheet", "assets", "assets", "tracks"],
            main: ["notes"],
            end: ["moves", "oracles", "game-log", "dice-tray"],
          },
        },
        version: 0,
      }),
    );
    await useBlockLayoutStore.persist.rehydrate();
    const { layout } = useBlockLayoutStore.getState();
    // The repeated Assets keeps its first place, and the unknown id is gone,
    // so Screen is added back at the end of its own column.
    expect(layout).toEqual({
      format: 1,
      start: ["sheet", "assets", "tracks"],
      main: ["notes"],
      end: ["moves", "oracles", "game-log", "second-screen"],
    });
  });

  it("reads a stored layout that leaves main empty as the default", async () => {
    localStorage.setItem(
      blockLayoutLocalStorageKey,
      JSON.stringify({
        state: {
          layout: {
            format: 1,
            start: ["sheet", "assets", "tracks"],
            main: [],
            end: ["moves", "oracles", "game-log", "second-screen"],
          },
        },
        version: 0,
      }),
    );
    await useBlockLayoutStore.persist.rehydrate();
    expect(useBlockLayoutStore.getState().layout).toEqual(DEFAULT_BLOCK_LAYOUT);
  });

  it("opens a slot on a block of that slot", () => {
    useBlockLayoutStore.getState().setOpenBlock("end", "game-log");
    expect(useBlockLayoutStore.getState().openBlocks).toEqual({
      start: "sheet",
      main: "notes",
      end: "game-log",
    });
  });

  it("keeps the open tabs out of storage", () => {
    useBlockLayoutStore.getState().setLayout(movedLayout);
    useBlockLayoutStore.getState().setOpenBlock("main", "game-log");
    expect(storedState().state.openBlocks).toBeUndefined();
  });
});
