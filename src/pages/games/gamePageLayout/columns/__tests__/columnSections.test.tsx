import { render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useBlockLayoutStore } from "stores/blockLayout.store";

import { TestWrapper } from "tests/TestWrapper";

import { DEFAULT_BLOCK_LAYOUT, SLOT_IDS } from "../../blocks/blockLayout";
import { DEFAULT_SHEET_FIRST_LAYOUT } from "../../blocks/sheetFirstLayout";
import {
  useBlocks,
  useCharacterSheetSections,
  useGameOverviewSections,
  useReferenceSections,
} from "../columnSections";

// The registry is the game page's one list of blocks: what each tab is
// called, its icon, the id its column uses for it, whether it is
// available, and the content it shows. The columns' existing section hooks
// read it, so the phone and Sheet First paths keep their tab lists.

const secondScreen = vi.hoisted(() => ({ on: false }));
vi.mock("hooks/advancedFeatures/useSecondScreenFeature", () => ({
  useSecondScreenFeature: () => secondScreen.on,
}));

vi.mock("pages/games/characterSheet/components/CharacterSection", () => ({
  CharacterSection: () => <p>Character content</p>,
}));
vi.mock("pages/games/overviewSheet/GameOverviewHeader", () => ({
  GameOverviewHeader: () => <p>Overview header</p>,
}));
vi.mock("pages/games/overviewSheet/CharactersAndUsersTab", () => ({
  CharactersAndUsersTab: () => <p>Characters content</p>,
}));
vi.mock("pages/games/characterSheet/components/AssetsSection", () => ({
  AssetsSection: () => <p>Assets content</p>,
}));
vi.mock("pages/games/characterSheet/components/TracksSection", () => ({
  TracksSection: () => <p>Tracks content</p>,
}));
vi.mock("pages/games/characterSheet/components/NotesSection", () => ({
  NotesSection: () => <p>Notes content</p>,
}));
vi.mock("components/datasworn/MoveTree", () => ({
  MoveTree: () => <p>Moves content</p>,
}));
vi.mock("components/datasworn/OracleTree", () => ({
  OracleTree: () => <p>Oracles content</p>,
}));
vi.mock("pages/games/characterSheet/components/GameLog", () => ({
  GameLog: (props: { open: boolean }) => (
    <p>{props.open ? "Game Log, open" : "Game Log, closed"}</p>
  ),
}));
vi.mock("pages/games/characterSheet/components/SecondScreenSection", () => ({
  SecondScreenSectionSettings: () => <p>Screen content</p>,
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <TestWrapper>{children}</TestWrapper>
);

function blocks(context: "character" | "game") {
  return renderHook(() => useBlocks(context), { wrapper }).result.current;
}

function content(context: "character" | "game", id: string, open = false) {
  const block = blocks(context).find((candidate) => candidate.id === id);
  if (!block) throw new Error(`No block ${id}`);
  const Content = block.content;
  render(<Content open={open} />);
}

describe("the block registry", () => {
  it("lists every block, in the order the registry keeps", () => {
    secondScreen.on = false;
    expect(blocks("character").map((block) => block.id)).toEqual([
      "sheet",
      "assets",
      "tracks",
      "moves",
      "oracles",
      "game-log",
      "second-screen",
      "notes",
    ]);
  });

  it("registers exactly the blocks the default layout places", () => {
    secondScreen.on = false;
    const placed = SLOT_IDS.flatMap((slot) => DEFAULT_BLOCK_LAYOUT[slot]);
    for (const context of ["character", "game"] as const) {
      expect(
        blocks(context)
          .map((block) => block.id)
          .sort(),
      ).toEqual([...placed].sort());
    }
  });

  it("gives a character's blocks the expected tabs and titles", () => {
    secondScreen.on = false;
    const character = blocks("character");
    expect(
      character.map((block) => [block.id, block.sectionId, block.title]),
    ).toEqual([
      ["sheet", "overview", "Overview"],
      ["assets", "assets", "Assets"],
      ["tracks", "tracks", "Tracks"],
      ["moves", "moves", "Moves"],
      ["oracles", "oracles", "Oracles"],
      ["game-log", "game-log", "Game Log"],
      ["second-screen", "second-screen", "Screen"],
      ["notes", "notes", "Notes"],
    ]);
  });

  it("gives the game's page its own first block", () => {
    secondScreen.on = false;
    const game = blocks("game");
    expect(game[0]).toMatchObject({
      id: "sheet",
      sectionId: "characters",
      title: "Characters",
    });
    expect(game.slice(1).map((block) => [block.id, block.title])).toEqual(
      blocks("character")
        .slice(1)
        .map((block) => [block.id, block.title]),
    );
  });

  it("marks Screen available only with Second Screen on", () => {
    secondScreen.on = false;
    expect(
      blocks("character").find((block) => block.id === "second-screen")
        ?.available,
    ).toBe(false);

    secondScreen.on = true;
    expect(
      blocks("character").find((block) => block.id === "second-screen")
        ?.available,
    ).toBe(true);
  });

  it("shows each block's own content", () => {
    secondScreen.on = true;
    content("character", "sheet");
    expect(screen.getByText("Character content")).toBeInTheDocument();
    content("game", "sheet");
    expect(screen.getByText("Overview header")).toBeInTheDocument();
    expect(screen.getByText("Characters content")).toBeInTheDocument();
    content("character", "assets");
    expect(screen.getByText("Assets content")).toBeInTheDocument();
    content("character", "tracks");
    expect(screen.getByText("Tracks content")).toBeInTheDocument();
    content("character", "notes");
    expect(screen.getByText("Notes content")).toBeInTheDocument();
    content("character", "moves");
    expect(screen.getByText("Moves content")).toBeInTheDocument();
    content("character", "oracles");
    expect(screen.getByText("Oracles content")).toBeInTheDocument();
    content("character", "second-screen");
    expect(screen.getByText("Screen content")).toBeInTheDocument();
  });

  it("tells the Game Log whether it is the open tab of its slot", () => {
    secondScreen.on = false;
    content("character", "game-log", false);
    expect(screen.getByText("Game Log, closed")).toBeInTheDocument();
    content("character", "game-log", true);
    expect(screen.getByText("Game Log, open")).toBeInTheDocument();
  });
});

describe("the columns' existing section hooks", () => {
  it("give a character's column Overview, Assets and Tracks", () => {
    const sections = renderHook(() => useCharacterSheetSections(), {
      wrapper,
    }).result.current;
    expect(sections.map((section) => [section.id, section.title])).toEqual([
      ["overview", "Overview"],
      ["assets", "Assets"],
      ["tracks", "Tracks"],
    ]);
  });

  it("give the game overview column Characters, Assets and Tracks", () => {
    const sections = renderHook(() => useGameOverviewSections(), {
      wrapper,
    }).result.current;
    expect(sections.map((section) => [section.id, section.title])).toEqual([
      ["characters", "Characters"],
      ["assets", "Assets"],
      ["tracks", "Tracks"],
    ]);
  });

  it("give the reference its sections, with Screen only when it is on", () => {
    secondScreen.on = false;
    let sections = renderHook(() => useReferenceSections(), { wrapper }).result
      .current;
    expect(sections.map((section) => [section.id, section.title])).toEqual([
      ["moves", "Moves"],
      ["oracles", "Oracles"],
      ["game-log", "Game Log"],
    ]);

    secondScreen.on = true;
    sections = renderHook(() => useReferenceSections(), { wrapper }).result
      .current;
    expect(sections.map((section) => section.id)).toEqual([
      "moves",
      "oracles",
      "game-log",
      "second-screen",
    ]);
  });

  it("give the reference the blocks Sheet First's layout keeps there", () => {
    secondScreen.on = false;
    useBlockLayoutStore.setState({
      sheetFirstLayout: {
        format: 1,
        reference: ["oracles", "moves", "second-screen"],
        tabs: ["game-log"],
      },
    });
    try {
      const sections = renderHook(() => useReferenceSections(), { wrapper })
        .result.current;
      expect(sections.map((section) => section.id)).toEqual([
        "oracles",
        "moves",
      ]);
    } finally {
      useBlockLayoutStore.setState({
        sheetFirstLayout: DEFAULT_SHEET_FIRST_LAYOUT,
      });
    }
  });
});
