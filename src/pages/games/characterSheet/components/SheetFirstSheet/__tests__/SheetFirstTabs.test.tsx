/**
 * The Sheet First sheet's tabs: Notes last, blocks the layout moved here
 * before them, the third tab named for the game, and the open tab kept in
 * the layout store so the Notes keybind can open it.
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  DEFAULT_SHEET_FIRST_LAYOUT,
  SheetFirstLayout,
} from "pages/games/gamePageLayout/blocks/sheetFirstLayout";

import { useBlockLayoutStore } from "stores/blockLayout.store";
import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { TestWrapper } from "tests/TestWrapper";

import { SheetFirstTabs } from "../SheetFirstTabs";

const rules = vi.hoisted(() => ({
  wording: "starforged" as "ironsworn" | "starforged",
  trackKind: "legacy" as "legacy" | "special" | "none",
}));

vi.mock("pages/games/characterSheet/hooks/useImpactsWording", () => ({
  useImpactsWording: () => rules.wording,
}));
vi.mock("pages/games/characterSheet/hooks/useSpecialTrackKind", () => ({
  useSpecialTrackKind: () => rules.trackKind,
}));
vi.mock("../../AssetsSection", () => ({ AssetsSection: () => "assets" }));
vi.mock("../../TracksSection", () => ({ TracksSection: () => "tracks" }));
vi.mock("../../NotesSection", () => ({ NotesSection: () => "the notes" }));
const log = vi.hoisted(() => ({ open: [] as boolean[] }));
vi.mock("../../GameLog", () => ({
  GameLog: (props: { open: boolean }) => {
    log.open.push(props.open);
    return "the log";
  },
}));
vi.mock("components/datasworn/MoveTree", () => ({ MoveTree: () => "moves" }));
vi.mock("components/datasworn/OracleTree", () => ({
  OracleTree: () => "oracles",
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameLogUnreadCount", () => ({
  useGameLogUnreadCount: () => 3,
}));
vi.mock("../../CharacterSection/ImpactsSection", () => ({
  ImpactsSection: () => "impacts",
}));
vi.mock("../../CharacterSection/LegacyTracks", () => ({
  LegacyTracks: () => "legacy tracks",
}));
vi.mock("../../CharacterSection/ExperienceSection", () => ({
  ExperienceSection: () => "experience",
}));

const logInTabs: SheetFirstLayout = {
  format: 1,
  reference: ["moves", "oracles", "second-screen"],
  tabs: ["game-log"],
};

afterEach(() => {
  cleanup();
  useGamePageLayoutStore.getState().setSheetFirstTab("assets");
  useBlockLayoutStore.setState({
    sheetFirstLayout: DEFAULT_SHEET_FIRST_LAYOUT,
  });
  log.open = [];
  rules.wording = "starforged";
  rules.trackKind = "legacy";
});

function tabNames() {
  return screen.getAllByRole("tab").map((tab) => tab.textContent);
}

describe("SheetFirstTabs", () => {
  it("puts Notes last and names the third tab for Starforged", () => {
    render(<SheetFirstTabs />, { wrapper: TestWrapper });
    expect(tabNames()).toEqual([
      "Assets",
      "Tracks",
      "Impacts and Legacy",
      "Notes",
    ]);
  });

  it("says Debilities and Experience for Ironsworn", () => {
    rules.wording = "ironsworn";
    rules.trackKind = "special";
    render(<SheetFirstTabs />, { wrapper: TestWrapper });
    expect(tabNames()[2]).toBe("Debilities and Experience");
  });

  it("keeps the open tab in the store, and the notes mounted", async () => {
    render(<SheetFirstTabs />, { wrapper: TestWrapper });
    expect(screen.getByText("the notes")).not.toBeVisible();

    await userEvent.click(screen.getByRole("tab", { name: "Notes" }));
    expect(useGamePageLayoutStore.getState().sheetFirstTab).toBe("notes");
    expect(screen.getByText("the notes")).toBeVisible();
  });

  it("leaves the reference's blocks to the reference by default", () => {
    render(<SheetFirstTabs />, { wrapper: TestWrapper });
    expect(screen.queryByRole("tab", { name: /Game Log/ })).toBeNull();
    expect(screen.queryByText("the log")).toBeNull();
  });

  it("puts a block the layout moved here before Notes, with its count", async () => {
    useBlockLayoutStore.setState({ sheetFirstLayout: logInTabs });
    render(<SheetFirstTabs />, { wrapper: TestWrapper });
    expect(tabNames()).toEqual([
      "Assets",
      "Tracks",
      "Impacts and Legacy",
      "Game Log3",
      "Notes",
    ]);
    expect(log.open.at(-1)).toBe(false);

    await userEvent.click(screen.getByRole("tab", { name: "Game Log, 3 new" }));
    expect(screen.getByText("the log")).toBeVisible();
    expect(log.open.at(-1)).toBe(true);
  });

  it("opens the first tab when the open Game Log moves to the reference", () => {
    useBlockLayoutStore.setState({ sheetFirstLayout: logInTabs });
    useGamePageLayoutStore.getState().setSheetFirstTab("game-log");
    render(<SheetFirstTabs />, { wrapper: TestWrapper });
    act(() =>
      useBlockLayoutStore.setState({
        sheetFirstLayout: DEFAULT_SHEET_FIRST_LAYOUT,
      }),
    );
    expect(screen.getByRole("tab", { name: "Assets" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
});
