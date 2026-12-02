/**
 * The Sheet First sheet's tabs: Notes last, the third tab named for the
 * game, and the open tab kept in the layout store so the Notes keybind can
 * open it.
 */
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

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
vi.mock("../../CharacterSection/ImpactsSection", () => ({
  ImpactsSection: () => "impacts",
}));
vi.mock("../../CharacterSection/LegacyTracks", () => ({
  LegacyTracks: () => "legacy tracks",
}));
vi.mock("../../CharacterSection/ExperienceSection", () => ({
  ExperienceSection: () => "experience",
}));

afterEach(() => {
  cleanup();
  useGamePageLayoutStore.getState().setSheetFirstTab("assets");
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
});
