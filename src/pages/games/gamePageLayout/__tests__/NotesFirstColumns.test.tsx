import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  ModifierKeys,
  useAccessibilityState,
} from "stores/accessibility.store";
import { useAppState } from "stores/appState.store";
import { useAuthStore } from "stores/auth.store";
import { useBlockLayoutStore } from "stores/blockLayout.store";
import { useDataswornTreeStore } from "stores/dataswornTree.store";
import { useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";
import { useGamePageLayoutStore } from "stores/gamePageLayout.store";
import { useNotesStore } from "stores/notes.store";

import { TestWrapper } from "tests/TestWrapper";
import { mockWindowWidth } from "tests/mockWindowWidth";

import CharacterSheetPage from "../../characterSheet/CharacterSheetPage";
import GameOverviewSheet from "../../overviewSheet/GameOverviewSheet";
import GameLayout from "../GameLayout";
import {
  BlockId,
  BlockLayout,
  DEFAULT_BLOCK_LAYOUT,
  SlotId,
} from "../blocks/blockLayout";
import { NOTES_ID } from "../hooks/useGameKeybinds";

// Pins what the game page's three columns show: which tabs each column
// has, in what order, under which heading, what its rail offers when the
// column is collapsed, where the keybinds send focus and when the Game Log
// counts as seen. The page is the real GameLayout, whose Notes First columns
// build their tabs from the block registry; only the content of each tab is
// a stand-in.

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

vi.mock("../hooks/useSyncGame", () => ({ useSyncGame: () => {} }));
vi.mock("../hooks/useSyncOpenNoteItem", () => ({
  useSyncOpenNoteItem: () => {},
}));
vi.mock("pages/games/hooks/useSyncColorScheme", () => ({
  useSyncColorScheme: () => {},
}));
vi.mock("stores/secondScreen.store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSyncSecondScreenSettingsIfActive: () => {},
}));
vi.mock("../GameSettings", () => ({ GameSettings: () => null }));
vi.mock("components/Layout/AppSettingsMenu", () => ({
  AppSettingsMenu: () => <button type="button">Settings</button>,
}));

const secondScreen = vi.hoisted(() => ({ on: false }));
const assetsCrash = vi.hoisted(() => ({ on: false }));
const gameLogSeen = vi.hoisted(() => vi.fn());
vi.mock("hooks/advancedFeatures/useSecondScreenFeature", () => ({
  useSecondScreenFeature: () => secondScreen.on,
}));

// The tabs' contents.
vi.mock("../../characterSheet/components/CharacterSection", () => ({
  CharacterSection: () => <p>Character content</p>,
}));
vi.mock("../../characterSheet/components/AssetsSection", () => ({
  AssetsSection: () => {
    if (assetsCrash.on) throw new Error("Assets crashed");
    return <p>Assets content</p>;
  },
}));
vi.mock("../../characterSheet/components/TracksSection", () => ({
  TracksSection: () => <p>Tracks content</p>,
}));
vi.mock("../../overviewSheet/CharactersAndUsersTab", () => ({
  CharactersAndUsersTab: () => <p>Characters content</p>,
}));
vi.mock("../../overviewSheet/GameOverviewHeader", () => ({
  GameOverviewHeader: () => null,
}));
// The notes' own strip of tabs is the real one, since a layout can pin
// blocks in it. Only an open tab's content is a stand-in.
vi.mock("../../characterSheet/components/NotesSection", async () => {
  const { NoteTabs } = await import(
    "../../characterSheet/components/NotesSection/NoteTabs/NoteTabs"
  );
  return { NotesSection: () => <NoteTabs /> };
});
vi.mock(
  "../../characterSheet/components/NotesSection/NoteTabs/NoteTabContents",
  () => ({
    NoteTabContents: () => (
      <a id={NOTES_ID} href="#notes">
        Notes content
      </a>
    ),
  }),
);
vi.mock("components/datasworn/MoveTree", () => ({
  MoveTree: () => <p>Moves content</p>,
}));
vi.mock("components/datasworn/OracleTree", () => ({
  OracleTree: () => <p>Oracles content</p>,
}));
vi.mock("../../characterSheet/components/GameLog", async () => {
  const { useGameLogOpen } = await import("stores/appState.store");
  return {
    GameLog: (props: { open: boolean }) => {
      // The real GameLog writes the last-seen time in an effect on `open`,
      // and counts itself open for the unread count; its own test covers
      // both. Here we record that the layout passed it, and count it open
      // the same way.
      useGameLogOpen(props.open);
      if (props.open) gameLogSeen();
      return <p>{props.open ? "Game Log, open" : "Game Log, closed"}</p>;
    },
  };
});
vi.mock("../../characterSheet/components/SecondScreenSection", () => ({
  SecondScreenSectionSettings: () => <p>Screen content</p>,
}));

const GAME_ID = "game-1";

function renderGamePage(path: string) {
  return render(
    <TestWrapper>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/games/:gameId" Component={GameLayout}>
            <Route index Component={GameOverviewSheet} />
            <Route path="c/:characterId" Component={CharacterSheetPage} />
          </Route>
        </Routes>
      </MemoryRouter>
    </TestWrapper>,
  );
}

/** The names of a tab list's tabs, in order. */
function tabNames(listName: string) {
  const list = screen.getByRole("tablist", { name: listName, hidden: true });
  return within(list)
    .getAllByRole("tab", { hidden: true })
    .map((tab) => tab.textContent);
}

function railButtons(group: string) {
  return within(screen.getByRole("group", { name: group, hidden: true }))
    .getAllByRole("button", { hidden: true })
    .map((button) => button.getAttribute("aria-label") ?? button.textContent);
}

let restoreWidth = () => {};

beforeEach(() => {
  Element.prototype.scrollBy ??= () => {};
  secondScreen.on = false;
  assetsCrash.on = false;
  useAppState.getState().resetGameLogNotificationCount();
  useAuthStore.setState({ uid: "me" });
  useDataswornTreeStore.setState({ rulesError: null });
  useGameStore.setState({
    gameId: GAME_ID,
    game: { name: "Ashen Reach", worldId: null, gameType: "co-op" } as never,
    loading: false,
    error: undefined,
  });
  useGameCharactersStore.setState({
    loading: false,
    characters: { "c-ash": { name: "Ash", uid: "someone" } as never },
  });
  useBlockLayoutStore.setState({
    layout: DEFAULT_BLOCK_LAYOUT,
    openBlocks: { start: "sheet", main: "notes", end: "moves" },
  });
  // One note open in the notes' strip.
  useNotesStore.setState({
    noteState: {
      loading: false,
      notes: { "note-journal": { title: "Journal" } as never },
      permissions: {},
    },
    folderState: { loading: false, folders: {}, permissions: {} },
    noteTabItems: { "tab-journal": { type: "note", itemId: "note-journal" } },
    noteTabOrder: ["tab-journal"],
    openTabId: "tab-journal",
  });
  gameLogSeen.mockClear();
});

afterEach(() => {
  restoreWidth();
});

// Wide (1200px and up) keeps three columns, medium (from 900px) stacks the
// two side columns, and compact (from 600px) puts them on a rail. All three
// build the same tabs.
describe.each([1280, 1000, 700])("the game page's tabs at %spx", (width) => {
  beforeEach(() => {
    restoreWidth = mockWindowWidth(width);
  });

  it("gives a character's page its three columns and their tabs", () => {
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(tabNames("Character Sections")).toEqual([
      "Overview",
      "Assets",
      "Tracks",
    ]);
    expect(tabNames("Reference Sections")).toEqual([
      "Moves",
      "Oracles",
      "Game Log",
    ]);
    // The notes are one column, whose strip holds only the open notes.
    expect(tabNames("Open notes")).toEqual(["Journal"]);
    expect(screen.queryByRole("tablist", { name: "Notes" })).toBe(null);
    expect(screen.getByText("Notes content")).toBeInTheDocument();
    expect(screen.getByText("Character content")).toBeInTheDocument();
    expect(screen.getByText("Moves content")).toBeInTheDocument();
  });

  it("gives the game's page its own first tab", () => {
    renderGamePage(`/games/${GAME_ID}`);

    expect(tabNames("Game Overview Sections")).toEqual([
      "Characters",
      "Assets",
      "Tracks",
    ]);
    expect(tabNames("Reference Sections")).toEqual([
      "Moves",
      "Oracles",
      "Game Log",
    ]);
    expect(screen.queryByRole("tablist", { name: "Character Sections" })).toBe(
      null,
    );
  });

  it("opens each column on its first tab", () => {
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    const selected = (listName: string) =>
      within(screen.getByRole("tablist", { name: listName, hidden: true }))
        .getAllByRole("tab", { hidden: true })
        .filter((tab) => tab.getAttribute("aria-selected") === "true")
        .map((tab) => tab.textContent);
    expect(selected("Character Sections")).toEqual(["Overview"]);
    expect(selected("Reference Sections")).toEqual(["Moves"]);
  });

  it("adds a Screen tab to the reference with Second Screen on", () => {
    secondScreen.on = true;
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(tabNames("Reference Sections")).toEqual([
      "Moves",
      "Oracles",
      "Game Log",
      "Screen",
    ]);
  });

  it("keeps the same tabs when the reference opens on another", () => {
    useBlockLayoutStore.getState().setOpenBlock("end", "oracles");
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(tabNames("Reference Sections")).toEqual([
      "Moves",
      "Oracles",
      "Game Log",
    ]);
  });
});

// The headings name the columns, and the Collapse and Expand buttons and the
// rail's groups use the same titles. Wide puts the notes between the side
// columns. Medium stacks the side columns in one column that comes first.
describe.each([
  [1280, ["Notes", "Reference"]],
  [1000, ["Reference", "Notes"]],
])("the column headings at %spx", (width, afterTheSheet) => {
  beforeEach(() => {
    restoreWidth = mockWindowWidth(width);
  });

  function headings() {
    return screen
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
  }

  it("names a character's page's columns Character, Notes and Reference", () => {
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);
    expect(headings()).toEqual(["Character", ...afterTheSheet]);
  });

  it("names the game's page's columns Game Overview, Notes and Reference", () => {
    renderGamePage(`/games/${GAME_ID}`);
    expect(headings()).toEqual(["Game Overview", ...afterTheSheet]);
  });
});

// At 700px the two side columns wait on one rail, a group of buttons for each
// column titled as its heading, with one button for each of the column's tabs.
describe("the rail at 700px", () => {
  beforeEach(() => {
    restoreWidth = mockWindowWidth(700);
  });

  it("has a button for each tab of a character's page's columns", () => {
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);
    expect(railButtons("Character")).toEqual(["Overview", "Assets", "Tracks"]);
    expect(railButtons("Reference")).toEqual(["Moves", "Oracles", "Game Log"]);
  });

  it("has a button for each tab of the game's page's columns", () => {
    renderGamePage(`/games/${GAME_ID}`);
    expect(railButtons("Game Overview")).toEqual([
      "Characters",
      "Assets",
      "Tracks",
    ]);
    expect(railButtons("Reference")).toEqual(["Moves", "Oracles", "Game Log"]);
  });

  it("adds a Screen button with Second Screen on", () => {
    secondScreen.on = true;
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);
    expect(railButtons("Reference")).toEqual([
      "Moves",
      "Oracles",
      "Game Log",
      "Screen",
    ]);
  });
});

// Each keybind focuses the heading of its column, or the notes' first
// breadcrumb. None of them changes a tab.
describe("the keybinds at 1280px", () => {
  beforeEach(() => {
    restoreWidth = mockWindowWidth(1280);
    useAccessibilityState.setState({
      modifierKey: ModifierKeys.Alt,
      keybinds: {
        "overview-section": "Digit1",
        "notes-section": "Digit2",
        "reference-section": "Digit3",
      },
    });
  });
  afterEach(() => {
    useAccessibilityState.setState({ modifierKey: undefined, keybinds: {} });
  });

  it("focuses the character column's heading on a character's page", async () => {
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);
    await userEvent.keyboard("{Alt>}1{/Alt}");
    expect(screen.getByRole("heading", { name: "Character" })).toHaveFocus();
  });

  it("focuses the overview column's heading on the game's page", async () => {
    renderGamePage(`/games/${GAME_ID}`);
    await userEvent.keyboard("{Alt>}1{/Alt}");
    expect(
      screen.getByRole("heading", { name: "Game Overview" }),
    ).toHaveFocus();
  });

  it("focuses the notes", async () => {
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);
    await userEvent.keyboard("{Alt>}2{/Alt}");
    expect(screen.getByText("Notes content")).toHaveFocus();
  });

  it("focuses the reference column's heading, leaving its tab alone", async () => {
    useBlockLayoutStore.getState().setOpenBlock("end", "oracles");
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);
    await userEvent.keyboard("{Alt>}3{/Alt}");
    expect(screen.getByRole("heading", { name: "Reference" })).toHaveFocus();
    expect(useBlockLayoutStore.getState().openBlocks.end).toBe("oracles");
  });
});

// The log counts as seen while it is the reference's open tab, whether or not
// the reference is on screen. At compact width the reference waits on the rail
// with its open tab still the log, and that counts as seen too. Players'
// unread counts depend on this, so these tests hold it in place.
describe("the Game Log's seen state", () => {
  function tab(name: string) {
    return screen.getByRole("tab", { name: new RegExp(name), hidden: true });
  }

  describe.each([1280, 1000, 700])("at %spx", (width) => {
    beforeEach(() => {
      restoreWidth = mockWindowWidth(width);
    });

    it("tells the log it is open only while its tab is the open one", async () => {
      renderGamePage(`/games/${GAME_ID}/c/c-ash`);
      expect(screen.getByText("Game Log, closed")).toBeInTheDocument();

      await userEvent.click(tab("Game Log"));
      expect(screen.getByText("Game Log, open")).toBeInTheDocument();

      await userEvent.click(tab("Oracles"));
      expect(screen.getByText("Game Log, closed")).toBeInTheDocument();
    });

    it("opens the log when the reference was left on it", () => {
      useBlockLayoutStore.getState().setOpenBlock("end", "game-log");
      renderGamePage(`/games/${GAME_ID}/c/c-ash`);
      expect(screen.getByText("Game Log, open")).toBeInTheDocument();
    });

    it("counts unread entries on the log's tab, in a game with others", () => {
      useAppState.setState({ gameLogNotificationCount: 3 });
      renderGamePage(`/games/${GAME_ID}/c/c-ash`);
      expect(tab("Game Log")).toHaveAccessibleName("Game Log, 3 new");
    });

    it("counts no unread entries in a solo game", () => {
      useGameStore.setState({
        game: { name: "Ashen Reach", worldId: null, gameType: "solo" } as never,
      });
      useAppState.setState({ gameLogNotificationCount: 3 });
      renderGamePage(`/games/${GAME_ID}/c/c-ash`);
      expect(tab("Game Log")).toHaveAccessibleName("Game Log");
    });
  });
});

// A layout with Game Log in the main slot and Assets in the end slot.
const movedLayout: BlockLayout = {
  format: 1,
  start: ["sheet", "tracks"],
  main: ["notes", "game-log"],
  end: ["assets", "moves", "oracles", "second-screen"],
};

function showLayout(layout: BlockLayout) {
  useBlockLayoutStore.setState({ layout });
}

describe("a layout with Game Log in main and Assets in the end slot", () => {
  beforeEach(() => {
    secondScreen.on = true;
    showLayout(movedLayout);
  });

  it("renders each block's content in its slot", () => {
    restoreWidth = mockWindowWidth(1280);
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(screen.getByText("Character content")).toBeInTheDocument();
    expect(screen.getByText("Notes content")).toBeInTheDocument();
    expect(screen.getByText("Assets content")).toBeInTheDocument();
    expect(screen.getByText("Game Log, closed")).toBeInTheDocument();
  });

  it.each([1280, 1000, 700])(
    "pins the log first in the notes' strip, with no strip above it, at %spx",
    (width) => {
      restoreWidth = mockWindowWidth(width);
      renderGamePage(`/games/${GAME_ID}/c/c-ash`);

      expect(tabNames("Game Log and open notes")).toEqual([
        "Game Log",
        "Journal",
      ]);
      expect(screen.queryByRole("tablist", { name: "Notes" })).toBe(null);
      // The main slot keeps its heading.
      expect(
        screen.getByRole("heading", { name: "Notes", hidden: true }),
      ).toBeInTheDocument();
    },
  );

  it("gives the pinned log no close button", () => {
    restoreWidth = mockWindowWidth(1280);
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(
      screen.getByRole("button", { name: "Close Journal" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Close Game Log" })).toBe(null);
  });

  it("shows the log from its pinned tab and counts it as seen, and a note's tab returns to Notes", async () => {
    restoreWidth = mockWindowWidth(1280);
    useAppState.setState({ gameLogNotificationCount: 3 });
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);
    const log = () => screen.getByRole("tab", { name: /Game Log/ });
    const journal = () => screen.getByRole("tab", { name: "Journal" });

    expect(log()).toHaveAccessibleName("Game Log, 3 new");
    expect(screen.getByText("Game Log, closed")).not.toBeVisible();
    expect(gameLogSeen).not.toHaveBeenCalled();

    await userEvent.click(log());
    expect(log()).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Game Log, open")).toBeVisible();
    expect(screen.getByText("Notes content")).not.toBeVisible();
    expect(useBlockLayoutStore.getState().openBlocks.main).toBe("game-log");
    expect(gameLogSeen).toHaveBeenCalled();
    act(() => useAppState.getState().setGameLogNotificationCount(4));
    expect(useAppState.getState().gameLogNotificationCount).toBe(0);
    expect(log()).toHaveAccessibleName("Game Log");
    // The notes store keeps its open note behind the log.
    expect(useNotesStore.getState().openTabId).toBe("tab-journal");
    expect(useNotesStore.getState().noteTabOrder).toEqual(["tab-journal"]);

    gameLogSeen.mockClear();
    await userEvent.click(journal());
    expect(journal()).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Notes content")).toBeVisible();
    expect(screen.getByText("Game Log, closed")).not.toBeVisible();
    expect(useBlockLayoutStore.getState().openBlocks.main).toBe("notes");
    expect(gameLogSeen).not.toHaveBeenCalled();
    act(() => useAppState.getState().setGameLogNotificationCount(5));
    expect(log()).toHaveAccessibleName("Game Log, 5 new");
  });

  it("moves across the pinned and the note tabs with the arrow keys", async () => {
    restoreWidth = mockWindowWidth(1280);
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    act(() => screen.getByRole("tab", { name: "Journal" }).focus());
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Game Log" })).toHaveFocus();
    expect(useBlockLayoutStore.getState().openBlocks.main).toBe("game-log");

    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Journal" })).toHaveFocus();
    expect(useBlockLayoutStore.getState().openBlocks.main).toBe("notes");
  });

  it("pins Assets when the layout puts it in main", async () => {
    restoreWidth = mockWindowWidth(1280);
    showLayout({
      format: 1,
      start: ["sheet", "tracks"],
      main: ["notes", "assets"],
      end: ["moves", "oracles", "game-log", "second-screen"],
    });
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(tabNames("Assets and open notes")).toEqual(["Assets", "Journal"]);
    await userEvent.click(screen.getByRole("tab", { name: "Assets" }));
    expect(screen.getByText("Assets content")).toBeVisible();
    expect(screen.getByText("Notes content")).not.toBeVisible();
  });

  it("keeps a strip of its own for a main slot without Notes", () => {
    restoreWidth = mockWindowWidth(1280);
    showLayout({
      format: 1,
      start: ["sheet", "tracks"],
      main: ["game-log", "assets"],
      end: ["moves", "oracles", "notes", "second-screen"],
    });
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(tabNames("Notes Column Sections")).toEqual(["Game Log", "Assets"]);
    // Notes in a side slot are one of its tabs, and pin nothing.
    expect(tabNames("Reference Column Sections")).toEqual([
      "Moves",
      "Oracles",
      "Notes",
      "Screen",
    ]);
    expect(tabNames("Open notes")).toEqual(["Journal"]);
  });

  it("pins nothing on the phone page", () => {
    restoreWidth = mockWindowWidth(375);
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(tabNames("Open notes")).toEqual(["Journal"]);
  });

  it("pins nothing with Sheet First", () => {
    restoreWidth = mockWindowWidth(1280);
    useGamePageLayoutStore.getState().setArrangement("sheetFirst");
    try {
      renderGamePage(`/games/${GAME_ID}/c/c-ash`);
      expect(tabNames("Open notes")).toEqual(["Journal"]);
    } finally {
      useGamePageLayoutStore.getState().setArrangement("notesFirst");
    }
  });

  it("keeps Moves, Oracles and Screen in the end slot", () => {
    restoreWidth = mockWindowWidth(1280);
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(tabNames("Reference Column Sections")).toEqual([
      "Assets",
      "Moves",
      "Oracles",
      "Screen",
    ]);
    expect(tabNames("Character Sections")).toEqual(["Overview", "Tracks"]);
  });

  it("gives the rail one button per block of each side slot", () => {
    restoreWidth = mockWindowWidth(700);
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(railButtons("Character")).toEqual(["Overview", "Tracks"]);
    expect(railButtons("Reference")).toEqual([
      "Assets",
      "Moves",
      "Oracles",
      "Screen",
    ]);
  });

  it("leaves an empty side slot out of the page", () => {
    restoreWidth = mockWindowWidth(1280);
    showLayout({
      format: 1,
      start: [],
      main: ["notes"],
      end: ["sheet", "assets", "tracks", "moves", "oracles", "game-log"],
    });
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(
      screen.queryByRole("heading", { name: "Character" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Notes" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Reference" }),
    ).toBeInTheDocument();
  });

  it("shows Notes in main when the only block there is unavailable", () => {
    secondScreen.on = false;
    restoreWidth = mockWindowWidth(1280);
    showLayout({
      format: 1,
      start: ["sheet", "assets", "tracks"],
      main: ["second-screen"],
      end: ["moves", "oracles", "game-log"],
    });
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(screen.getByText("Notes content")).toBeInTheDocument();
  });

  it("focuses the slot holding each keybind's block", async () => {
    restoreWidth = mockWindowWidth(1280);
    useAccessibilityState.setState({
      modifierKey: ModifierKeys.Alt,
      keybinds: {
        "overview-section": "Digit1",
        "notes-section": "Digit2",
        "reference-section": "Digit3",
      },
    });
    showLayout({
      format: 1,
      start: ["moves", "oracles", "game-log"],
      main: ["notes", "assets", "tracks", "second-screen"],
      end: ["sheet"],
    });
    useBlockLayoutStore.getState().setOpenBlock("main", "assets");
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);
    expect(screen.getByText("Assets content")).toBeVisible();

    // The sheet is in the end slot, whose heading is still Reference.
    await userEvent.keyboard("{Alt>}1{/Alt}");
    expect(screen.getByRole("heading", { name: "Reference" })).toHaveFocus();

    // Moves is in the start slot.
    await userEvent.keyboard("{Alt>}3{/Alt}");
    expect(screen.getByRole("heading", { name: "Character" })).toHaveFocus();

    // Notes opens its own tab first, then takes focus.
    await userEvent.keyboard("{Alt>}2{/Alt}");
    expect(useBlockLayoutStore.getState().openBlocks.main).toBe("notes");
    expect(screen.getByText("Notes content")).toHaveFocus();

    useAccessibilityState.setState({ modifierKey: undefined, keybinds: {} });
  });
});

// The unread count stays at 0 while the log is open, in whichever column
// the layout puts it or with Sheet First, and counts again once another tab
// is open.
describe("the Game Log's unread count", () => {
  it.each<[string, SlotId, BlockId, BlockLayout]>([
    ["Notes", "main", "notes", movedLayout],
    ["Reference", "end", "moves", DEFAULT_BLOCK_LAYOUT],
    [
      "Character",
      "start",
      "sheet",
      {
        format: 1,
        start: ["sheet", "game-log", "tracks"],
        main: ["notes"],
        end: ["assets", "moves", "oracles", "second-screen"],
      },
    ],
  ])(
    "keeps the unread count at 0 while the log is open in the %s column, and counts again once it closes",
    (_column, slot, other, layout) => {
      restoreWidth = mockWindowWidth(1280);
      showLayout(layout);
      renderGamePage(`/games/${GAME_ID}/c/c-ash`);

      act(() => useAppState.getState().setGameLogNotificationCount(3));
      expect(useAppState.getState().gameLogNotificationCount).toBe(3);
      expect(gameLogSeen).not.toHaveBeenCalled();

      act(() => useBlockLayoutStore.getState().setOpenBlock(slot, "game-log"));
      expect(useAppState.getState().gameLogNotificationCount).toBe(0);
      act(() => useAppState.getState().setGameLogNotificationCount(4));
      expect(useAppState.getState().gameLogNotificationCount).toBe(0);
      expect(gameLogSeen).toHaveBeenCalled();

      gameLogSeen.mockClear();
      act(() => useBlockLayoutStore.getState().setOpenBlock(slot, other));
      act(() => useAppState.getState().setGameLogNotificationCount(5));
      expect(useAppState.getState().gameLogNotificationCount).toBe(5);
      expect(gameLogSeen).not.toHaveBeenCalled();
    },
  );
  it("keeps the unread count at 0 while the log is Sheet First's open reference tab", () => {
    restoreWidth = mockWindowWidth(1280);
    useGamePageLayoutStore.getState().setArrangement("sheetFirst");
    try {
      renderGamePage(`/games/${GAME_ID}/c/c-ash`);
      act(() => useAppState.getState().setGameLogNotificationCount(3));
      expect(useAppState.getState().gameLogNotificationCount).toBe(3);

      act(() => useBlockLayoutStore.getState().setOpenBlock("end", "game-log"));
      expect(useAppState.getState().gameLogNotificationCount).toBe(0);
      act(() => useAppState.getState().setGameLogNotificationCount(4));
      expect(useAppState.getState().gameLogNotificationCount).toBe(0);

      // A block that isn't a reference tab, open in Notes First's end slot,
      // leaves Sheet First's reference on Moves.
      act(() => useBlockLayoutStore.getState().setOpenBlock("end", "notes"));
      act(() => useAppState.getState().setGameLogNotificationCount(5));
      expect(useAppState.getState().gameLogNotificationCount).toBe(5);
      expect(
        screen.getByRole("tab", { name: "Moves", selected: true }),
      ).toBeInTheDocument();
    } finally {
      useGamePageLayoutStore.getState().setArrangement("notesFirst");
    }
  });
});

// Each block has its own error boundary, so a block that crashes shows the
// crash in its own tab, and the slot's tabs and other blocks keep working.
// Notes is the exception when blocks are pinned beside it, since their tabs
// are part of its strip, so these tests crash a block other than Notes.
describe("a block that crashes", () => {
  beforeEach(() => {
    restoreWidth = mockWindowWidth(1280);
    assetsCrash.on = true;
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.mocked(console.error).mockRestore();
  });

  it("keeps the other tabs of its column usable", async () => {
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(tabNames("Character Sections")).toEqual([
      "Overview",
      "Assets",
      "Tracks",
    ]);
    expect(screen.getByText("Character content")).toBeVisible();

    await userEvent.click(screen.getByRole("tab", { name: "Assets" }));
    expect(screen.getByText("Iron Link Crashed")).toBeVisible();

    await userEvent.click(screen.getByRole("tab", { name: "Tracks" }));
    expect(screen.getByText("Tracks content")).toBeVisible();
    expect(screen.getByText("Notes content")).toBeVisible();
    expect(screen.getByText("Moves content")).toBeVisible();
  });

  it("keeps the notes usable when it is pinned beside them", async () => {
    showLayout({
      format: 1,
      start: ["sheet", "tracks"],
      main: ["notes", "assets"],
      end: ["moves", "oracles", "game-log", "second-screen"],
    });
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);

    expect(tabNames("Assets and open notes")).toEqual(["Assets", "Journal"]);
    expect(screen.getByText("Notes content")).toBeVisible();

    await userEvent.click(screen.getByRole("tab", { name: "Assets" }));
    expect(screen.getByText("Iron Link Crashed")).toBeVisible();

    await userEvent.click(screen.getByRole("tab", { name: "Journal" }));
    expect(screen.getByText("Notes content")).toBeVisible();
  });
});

describe("a column whose open block moves away", () => {
  it("opens its first block instead", () => {
    restoreWidth = mockWindowWidth(1280);
    useBlockLayoutStore.getState().setOpenBlock("end", "game-log");
    renderGamePage(`/games/${GAME_ID}/c/c-ash`);
    expect(screen.getByText("Game Log, open")).toBeInTheDocument();

    act(() =>
      showLayout({
        format: 1,
        start: ["sheet", "assets", "tracks"],
        main: ["notes", "game-log"],
        end: ["moves", "oracles", "second-screen"],
      }),
    );
    expect(
      screen.getByRole("tab", { name: "Moves", hidden: true }),
    ).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Game Log, closed")).toBeInTheDocument();
  });
});

describe("a layout with Game Log in the start slot", () => {
  beforeEach(() => {
    showLayout({
      format: 1,
      start: ["sheet", "assets", "tracks", "game-log"],
      main: ["notes"],
      end: ["moves", "oracles", "second-screen"],
    });
  });

  describe.each([1280, 1000, 700])("at %spx", (width) => {
    beforeEach(() => {
      restoreWidth = mockWindowWidth(width);
    });

    it("counts the log as read while its tab is open, and not otherwise", () => {
      renderGamePage(`/games/${GAME_ID}/c/c-ash`);

      act(() => useAppState.getState().setGameLogNotificationCount(3));
      expect(useAppState.getState().gameLogNotificationCount).toBe(3);
      expect(gameLogSeen).not.toHaveBeenCalled();

      act(() =>
        useBlockLayoutStore.getState().setOpenBlock("start", "game-log"),
      );
      act(() => useAppState.getState().setGameLogNotificationCount(4));
      expect(useAppState.getState().gameLogNotificationCount).toBe(0);
      expect(gameLogSeen).toHaveBeenCalled();

      gameLogSeen.mockClear();
      act(() => useBlockLayoutStore.getState().setOpenBlock("start", "sheet"));
      act(() => useAppState.getState().setGameLogNotificationCount(5));
      expect(useAppState.getState().gameLogNotificationCount).toBe(5);
      expect(gameLogSeen).not.toHaveBeenCalled();
    });

    it("counts unread entries on the log's tab, in a game with others", () => {
      useAppState.setState({ gameLogNotificationCount: 3 });
      renderGamePage(`/games/${GAME_ID}/c/c-ash`);
      expect(
        screen.getByRole("tab", { name: /Game Log/, hidden: true }),
      ).toHaveAccessibleName("Game Log, 3 new");
    });
  });
});
