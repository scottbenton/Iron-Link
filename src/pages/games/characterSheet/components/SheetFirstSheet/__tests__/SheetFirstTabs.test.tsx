/**
 * The Sheet First center tabs: the blocks the layout puts there, Notes last,
 * the character's third tab named for the game, and the open tab kept in the
 * layout store so the Notes keybind can open it.
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PropsWithChildren } from "react";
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
const log = vi.hoisted(() => ({ open: [] as boolean[] }));

vi.mock("pages/games/characterSheet/hooks/useImpactsWording", () => ({
  useImpactsWording: () => rules.wording,
}));
vi.mock("pages/games/characterSheet/hooks/useSpecialTrackKind", () => ({
  useSpecialTrackKind: () => rules.trackKind,
}));
vi.mock("pages/games/characterSheet/CharacterSheetGate", () => ({
  CharacterSheetGate: (props: PropsWithChildren) => props.children,
}));
vi.mock("../../AssetsSection", () => ({ AssetsSection: () => "assets" }));
vi.mock("../../TracksSection", () => ({ TracksSection: () => "tracks" }));
vi.mock("../../NotesSection", () => ({ NotesSection: () => "the notes" }));
vi.mock("../../CharacterSection", () => ({
  CharacterSection: () => "character",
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
vi.mock("../../SecondScreenSection", () => ({
  SecondScreenSectionSettings: () => "screen",
}));
vi.mock("pages/games/overviewSheet/CharactersAndUsersTab", () => ({
  CharactersAndUsersTab: () => "the characters",
}));
vi.mock("pages/games/overviewSheet/GameOverviewHeader", () => ({
  GameOverviewHeader: () => "the game's name",
}));
vi.mock("components/datasworn/MoveTree", () => ({ MoveTree: () => "moves" }));
vi.mock("components/datasworn/OracleTree", () => ({
  OracleTree: () => "oracles",
}));
vi.mock("../../GameLog", () => ({
  GameLog: (props: { open: boolean }) => {
    log.open.push(props.open);
    return "the log";
  },
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameLogUnreadCount", () => ({
  useGameLogUnreadCount: () => 3,
}));

const logInTabs: SheetFirstLayout = {
  format: 1,
  tabs: ["sheet", "assets", "tracks", "legacy", "game-log", "notes"],
  reference: ["moves", "oracles", "second-screen"],
};

afterEach(() => {
  cleanup();
  useGamePageLayoutStore.getState().setSheetFirstTab("assets");
  useGamePageLayoutStore.getState().setSheetFirstOverviewTab("sheet");
  useBlockLayoutStore.setState({
    sheetFirstLayout: DEFAULT_SHEET_FIRST_LAYOUT,
  });
  rules.wording = "starforged";
  rules.trackKind = "legacy";
  log.open = [];
});

function tabNames() {
  return screen.getAllByRole("tab").map((tab) => tab.textContent);
}

describe("SheetFirstTabs", () => {
  it("shows a character the rest of the sheet, Notes last", () => {
    render(<SheetFirstTabs context="character" />, { wrapper: TestWrapper });
    expect(tabNames()).toEqual([
      "Assets",
      "Tracks",
      "Impacts and Legacy",
      "Notes",
    ]);
  });

  it("shows the game its characters, assets and tracks, without the band's name", () => {
    render(<SheetFirstTabs context="game" />, { wrapper: TestWrapper });
    expect(tabNames()).toEqual(["Characters", "Assets", "Tracks", "Notes"]);
    expect(screen.getByText("the characters")).toBeVisible();
    expect(screen.queryByText("the game's name")).toBeNull();
  });

  it("says Debilities and Experience for Ironsworn", () => {
    rules.wording = "ironsworn";
    rules.trackKind = "special";
    render(<SheetFirstTabs context="character" />, { wrapper: TestWrapper });
    expect(tabNames()[2]).toBe("Debilities and Experience");
  });

  it("keeps the open tab in the store, and the notes mounted", async () => {
    render(<SheetFirstTabs context="character" />, { wrapper: TestWrapper });
    expect(screen.getByText("the notes")).not.toBeVisible();

    await userEvent.click(screen.getByRole("tab", { name: "Notes" }));
    expect(useGamePageLayoutStore.getState().sheetFirstTab).toBe("notes");
    expect(screen.getByText("the notes")).toBeVisible();
  });

  it("leaves the reference's blocks to the reference by default", () => {
    render(<SheetFirstTabs context="character" />, { wrapper: TestWrapper });
    expect(screen.queryByRole("tab", { name: /Game Log/ })).toBeNull();
    expect(screen.queryByText("the log")).toBeNull();
  });

  it("shows a block moved here before Notes, with its count", async () => {
    useBlockLayoutStore.setState({ sheetFirstLayout: logInTabs });
    render(<SheetFirstTabs context="character" />, { wrapper: TestWrapper });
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

  it("leaves out a block moved to the reference", () => {
    useBlockLayoutStore.setState({
      sheetFirstLayout: {
        format: 1,
        tabs: ["sheet", "tracks", "legacy", "notes"],
        reference: ["assets", "moves", "oracles", "game-log", "second-screen"],
      },
    });
    render(<SheetFirstTabs context="character" />, { wrapper: TestWrapper });
    expect(tabNames()).toEqual(["Tracks", "Impacts and Legacy", "Notes"]);
  });

  it("opens the first tab when the open block moves to the reference", () => {
    useBlockLayoutStore.setState({ sheetFirstLayout: logInTabs });
    useGamePageLayoutStore.getState().setSheetFirstTab("game-log");
    render(<SheetFirstTabs context="character" />, { wrapper: TestWrapper });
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
