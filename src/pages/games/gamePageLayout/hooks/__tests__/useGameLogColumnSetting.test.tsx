import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";
import { useBlockLayoutStore } from "stores/blockLayout.store";

import { TestWrapper } from "tests/TestWrapper";

import {
  BlockLayout,
  DEFAULT_BLOCK_LAYOUT,
  readBlockLayout,
} from "../../blocks/blockLayout";
import { DEFAULT_SHEET_FIRST_LAYOUT } from "../../blocks/sheetFirstLayout";
import { useGameLogColumnSetting } from "../useGameLogColumnSetting";

const page = vi.hoisted(() => ({
  creating: false,
  characterId: "kira" as string | undefined,
}));
vi.mock("../useIsOnCharacterCreatePage", () => ({
  useIsOnCharacterCreatePage: () => page.creating,
}));
vi.mock("pages/games/characterSheet/hooks/useCharacterId", () => ({
  useCharacterIdOptional: () => page.characterId,
}));

function setting() {
  return renderHook(() => useGameLogColumnSetting(), { wrapper: TestWrapper });
}

beforeEach(() => {
  localStorage.clear();
  page.creating = false;
  page.characterId = "kira";
  useBlockLayoutStore.setState({ layout: DEFAULT_BLOCK_LAYOUT });
  useBlockLayoutStore.setState({
    sheetFirstLayout: DEFAULT_SHEET_FIRST_LAYOUT,
  });
  useAppState.setState({ announcement: null });
});

describe("useGameLogColumnSetting", () => {
  it("finds the log in the reference in the default layout", () => {
    expect(setting().result.current?.column).toBe("end");
  });

  it("names the columns by their headings", () => {
    expect(setting().result.current?.columnNames).toEqual({
      start: "Character",
      main: "Notes",
      end: "Reference",
    });
    page.characterId = undefined;
    expect(setting().result.current?.columnNames.start).toBe("Game Overview");
  });

  it("moves the log and announces the column by name", () => {
    const { result } = setting();
    act(() => result.current?.onColumnChange("main"));
    expect(useBlockLayoutStore.getState().layout.main).toEqual([
      "notes",
      "game-log",
    ]);
    expect(result.current?.column).toBe("main");
    expect(useAppState.getState().announcement).toBe(
      "Game Log moved to the Notes column",
    );
  });

  it("puts the log back in its default place in the reference", () => {
    const { result } = setting();
    act(() => result.current?.onColumnChange("start"));
    act(() => result.current?.onColumnChange("end"));
    expect(useBlockLayoutStore.getState().layout).toEqual(DEFAULT_BLOCK_LAYOUT);
    expect(useAppState.getState().announcement).toBe(
      "Game Log moved to the Reference column",
    );
  });

  it("announces nothing when the log does not move", () => {
    const { result } = setting();
    act(() => result.current?.onColumnChange("end"));
    expect(useBlockLayoutStore.getState().layout).toBe(DEFAULT_BLOCK_LAYOUT);

    // Nor does it leave the main column with only Screen.
    const logInMain: BlockLayout = {
      format: 1,
      start: ["sheet", "assets", "tracks", "notes"],
      main: ["game-log", "second-screen"],
      end: ["moves", "oracles"],
    };
    act(() => useBlockLayoutStore.setState({ layout: logInMain }));
    act(() => result.current?.onColumnChange("end"));
    expect(useBlockLayoutStore.getState().layout).toBe(logInMain);
    expect(useAppState.getState().announcement).toBeNull();
  });

  it("saves a layout that the stored-layout reader keeps as it is", () => {
    const { result } = setting();
    act(() => result.current?.onColumnChange("main"));
    const stored = JSON.parse(
      localStorage.getItem("iron-link-block-layout") ?? "null",
    );
    expect(stored.state.layout.main).toEqual(["notes", "game-log"]);
    expect(readBlockLayout(stored.state.layout)).toEqual(stored.state.layout);
  });

  it("moves Sheet First's log to the center tabs and back, by name", () => {
    const { result } = setting();
    expect(result.current?.sheetFirstColumn).toBe("reference");
    expect(result.current?.sheetFirstColumnNames).toEqual({
      reference: "Reference",
      tabs: "Center Tabs",
    });

    act(() => result.current?.onSheetFirstColumnChange("tabs"));
    expect(useBlockLayoutStore.getState().sheetFirstLayout).toEqual({
      format: 1,
      tabs: ["sheet", "assets", "tracks", "legacy", "game-log", "notes"],
      reference: ["moves", "oracles", "second-screen"],
    });
    expect(result.current?.sheetFirstColumn).toBe("tabs");
    expect(useAppState.getState().announcement).toBe(
      "Game Log moved to the center tabs",
    );

    act(() => result.current?.onSheetFirstColumnChange("reference"));
    expect(useBlockLayoutStore.getState().sheetFirstLayout).toEqual(
      DEFAULT_SHEET_FIRST_LAYOUT,
    );
    expect(useAppState.getState().announcement).toBe(
      "Game Log moved to the Reference column",
    );
    // Notes First's layout is its own.
    expect(useBlockLayoutStore.getState().layout).toBe(DEFAULT_BLOCK_LAYOUT);
  });

  it("announces nothing when Sheet First's log does not move", () => {
    const { result } = setting();
    act(() => result.current?.onSheetFirstColumnChange("reference"));
    expect(useBlockLayoutStore.getState().sheetFirstLayout).toBe(
      DEFAULT_SHEET_FIRST_LAYOUT,
    );
    expect(useAppState.getState().announcement).toBeNull();
  });

  it("offers nothing on character creation", () => {
    page.creating = true;
    expect(setting().result.current).toBeUndefined();
  });
});
