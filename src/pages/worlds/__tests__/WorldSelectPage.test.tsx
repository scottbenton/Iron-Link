import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TestWrapper } from "tests/TestWrapper";

import type { IUsersWorld } from "services/worlds.service";

import WorldSelectPage from "../WorldSelectPage";

// Characterization tests for the worlds list (slice 17): the page heading and
// Create World, its loading, error and empty states, and what each card says.

interface MockWorldsState {
  worlds: Record<string, IUsersWorld>;
  loading: boolean;
  error?: Error;
}

type Rules = {
  names: string[];
  error: boolean;
  source: "games" | "setting";
};

const mocks = vi.hoisted(() => ({
  state: { worlds: {}, loading: false } as MockWorldsState,
  rules: {} as Record<string, Rules | undefined>,
  loadUsersWorlds: vi.fn(),
}));

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("hooks/useSendPageViewEvents", () => ({
  PageCategory: { WorldSelect: "world-select" },
  useSendPageViewEvent: () => {},
}));
vi.mock("stores/users.worlds.store", () => ({
  useLoadUsersWorlds: () => mocks.loadUsersWorlds(),
  useUsersWorlds: (selector?: (state: MockWorldsState) => unknown) =>
    selector ? selector(mocks.state) : mocks.state,
}));
vi.mock("../useWorldRulesetNames", () => ({
  useWorldRulesetNames: (worldId: string) => mocks.rules[worldId],
}));

function world(overrides: Partial<IUsersWorld>): IUsersWorld {
  return {
    id: "world",
    name: "World",
    settingKey: null,
    role: null,
    ...overrides,
  } as IUsersWorld;
}

/** A world's card: the list item, or else the link, holding its h2. */
function getCard(name: string) {
  const heading = screen.getByRole("heading", { level: 2, name });
  const card = heading.closest("li") ?? heading.closest("a");
  if (!(card instanceof HTMLElement)) throw new Error(`No card for ${name}`);
  return card;
}

/** The card's link, which may be the card itself. */
function getCardLink(card: HTMLElement) {
  return card.matches("a") ? card : within(card).getByRole("link");
}

function renderPage() {
  return render(
    <TestWrapper>
      <MemoryRouter>
        <WorldSelectPage />
      </MemoryRouter>
    </TestWrapper>,
  );
}

beforeEach(() => {
  mocks.state = { worlds: {}, loading: false };
  mocks.rules = {};
  mocks.loadUsersWorlds.mockClear();
});

describe("WorldSelectPage", () => {
  it("names the page and links to Create World", () => {
    mocks.state.worlds = { a: world({ id: "a", name: "Ashlands" }) };
    renderPage();

    expect(
      screen.getByRole("heading", { level: 1, name: "Your Worlds" }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Worlds | Iron Link");
    expect(screen.getByRole("link", { name: "Create World" })).toHaveAttribute(
      "href",
      "/worlds/create",
    );
    expect(mocks.loadUsersWorlds).toHaveBeenCalled();
  });

  it("shows progress while the worlds load", () => {
    mocks.state.loading = true;
    renderPage();

    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(screen.queryByText("No worlds found")).not.toBeInTheDocument();
  });

  it("says when the worlds could not be loaded", () => {
    mocks.state.error = new Error("nope");
    renderPage();

    expect(
      screen.getByText("Failed to load your worlds. Please try again later."),
    ).toBeInTheDocument();
  });

  it("offers Create World when there are no worlds", () => {
    renderPage();

    expect(screen.getByText("No worlds found")).toBeInTheDocument();
    // One in the header, one in the empty state.
    expect(screen.getAllByRole("link", { name: "Create World" })).toHaveLength(
      2,
    );
  });

  it("links each card to its world and says where its rules come from", () => {
    mocks.state.worlds = {
      forge: world({ id: "forge", name: "The Forge" }),
      isles: world({ id: "isles", name: "The Isles" }),
      bare: world({ id: "bare", name: "Bare" }),
      broken: world({ id: "broken", name: "Broken" }),
      waiting: world({ id: "waiting", name: "Waiting" }),
    };
    mocks.rules = {
      forge: {
        names: ["Starforged", "Starsmith"],
        error: false,
        source: "games",
      },
      isles: { names: ["Sundered Isles"], error: false, source: "setting" },
      bare: { names: [], error: false, source: "setting" },
      broken: { names: [], error: true, source: "games" },
    };
    renderPage();

    const forge = getCard("The Forge");
    expect(
      within(forge).getByRole("heading", { level: 2, name: "The Forge" }),
    ).toBeInTheDocument();
    expect(getCardLink(forge)).toHaveAttribute("href", "/worlds/forge");
    expect(
      within(forge).getByText("Game rules: Starforged · Starsmith"),
    ).toBeInTheDocument();
    expect(
      within(getCard("The Isles")).getByText("Setting rules: Sundered Isles"),
    ).toBeInTheDocument();
    expect(
      within(getCard("Bare")).getByText("No setting rules"),
    ).toBeInTheDocument();
    expect(
      within(getCard("Broken")).getByText("Rules unavailable"),
    ).toBeInTheDocument();
    expect(
      within(getCard("Waiting")).getByText("Loading rules…"),
    ).toBeInTheDocument();
  });
});
