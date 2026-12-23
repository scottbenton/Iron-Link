import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useBlockLayoutStore } from "stores/blockLayout.store";

import { TestWrapper } from "tests/TestWrapper";

import { DEFAULT_SHEET_FIRST_LAYOUT } from "../../blocks/sheetFirstLayout";
import { useSheetFirstBlocks } from "../useSheetFirstBlocks";

// Sheet First's blocks for each of its slots, as its layout places them.

const secondScreen = vi.hoisted(() => ({ on: false }));
vi.mock("hooks/advancedFeatures/useSecondScreenFeature", () => ({
  useSecondScreenFeature: () => secondScreen.on,
}));
vi.mock("pages/games/characterSheet/hooks/useImpactsWording", () => ({
  useImpactsWording: () => "starforged",
}));
vi.mock("pages/games/characterSheet/hooks/useSpecialTrackKind", () => ({
  useSpecialTrackKind: () => "legacy",
}));
vi.mock("../../hooks/useGameLogUnreadCount", () => ({
  useGameLogUnreadCount: () => 2,
}));

function ids(slot: "tabs" | "reference", context: "character" | "game") {
  return renderHook(() => useSheetFirstBlocks(slot, context), {
    wrapper: TestWrapper,
  }).result.current.map((block) => block.id);
}

afterEach(() => {
  secondScreen.on = false;
  useBlockLayoutStore.setState({
    sheetFirstLayout: DEFAULT_SHEET_FIRST_LAYOUT,
  });
});

describe("useSheetFirstBlocks", () => {
  it("gives each page the center tabs it has", () => {
    expect(ids("tabs", "character")).toEqual([
      "assets",
      "tracks",
      "legacy",
      "notes",
    ]);
    expect(ids("tabs", "game")).toEqual(["sheet", "assets", "tracks", "notes"]);
  });

  it("gives the reference its blocks, with Screen only when it is on", () => {
    expect(ids("reference", "character")).toEqual([
      "moves",
      "oracles",
      "game-log",
    ]);
    secondScreen.on = true;
    expect(ids("reference", "game")).toEqual([
      "moves",
      "oracles",
      "game-log",
      "second-screen",
    ]);
  });

  it("follows the layout, and counts the Game Log's new entries", () => {
    useBlockLayoutStore.setState({
      sheetFirstLayout: {
        format: 1,
        tabs: ["sheet", "game-log", "notes"],
        reference: ["oracles", "assets", "moves", "tracks", "legacy"],
      },
    });
    expect(ids("tabs", "character")).toEqual(["game-log", "notes"]);
    expect(ids("reference", "character")).toEqual([
      "oracles",
      "assets",
      "moves",
      "tracks",
      "legacy",
    ]);
    const gameLog = renderHook(() => useSheetFirstBlocks("tabs", "game"), {
      wrapper: TestWrapper,
    }).result.current.find((block) => block.id === "game-log");
    expect(gameLog?.unread).toBe(2);
  });
});
