import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";
import { useGameLogStore } from "stores/gameLog.store";

import { TestWrapper } from "tests/TestWrapper";

import HomePage from "../HomePage";

const auth = vi.hoisted(() => ({ status: 1 }));
const pageView = vi.hoisted(() => vi.fn());

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("lib/audio.lib", () => ({
  dieRollSound: { play: () => Promise.resolve() },
  messageReceivedSound: { play: () => Promise.resolve() },
}));
vi.mock("stores/auth.store", async (importOriginal) => {
  const original = await importOriginal<typeof import("stores/auth.store")>();
  return {
    ...original,
    useAuthStatus: () => auth.status,
    useUID: () => undefined,
  };
});
vi.mock("hooks/useSendPageViewEvents", () => ({
  PageCategory: { Home: "home" },
  useSendPageViewEvent: pageView,
}));

function renderPage() {
  return render(
    <TestWrapper>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </TestWrapper>,
  );
}

// A How to Play step: its title, its words and the component beside them.
function getStep(title: string) {
  return screen
    .getByRole("heading", { level: 3, name: title })
    .closest("li") as HTMLElement;
}

function getLinks(name: string | RegExp) {
  return screen.getAllByRole("link", { name });
}

beforeEach(() => {
  auth.status = 1; // Unauthenticated
  pageView.mockClear();
  useAppState.getState().clearAllRolls();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("HomePage", () => {
  it("has one h1, a heading for each section and one for each step", () => {
    renderPage();

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole("heading", { level: 1, name: "Swear on Iron" }),
    ).toBeInTheDocument();
    expect(
      screen
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(["How to Play", "All Your Favorite Games", "Iron Link Is Free"]);
    expect(
      screen
        .getAllByRole("heading", { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual([
      "Create a Character",
      "Swear a Vow",
      "Consult the Oracle",
      "Map Your World",
      "Bring the Whole Party",
      "Ironsworn",
      "Starforged",
      "Sundered Isles",
      "And More",
    ]);
    expect(pageView).toHaveBeenCalledWith("home");
  });

  it("names the tab after the app alone", () => {
    renderPage();
    expect(document.title).toBe("Iron Link");
  });

  it("sends signed out visitors to sign in", () => {
    renderPage();

    // In the hero and again at the foot of the page.
    const start = getLinks("Start Playing");
    expect(start).toHaveLength(2);
    for (const link of start) {
      expect(link).toHaveAttribute("href", "/auth");
    }
    for (const link of getLinks("Sign In")) {
      expect(link).toHaveAttribute("href", "/auth");
    }
    expect(screen.queryByRole("link", { name: "Games" })).toBeNull();
  });

  it("lays the signed-out navigation over the hero", () => {
    renderPage();

    const nav = screen.getByRole("navigation", { name: "Site" });
    expect(
      within(nav).getByRole("link", { name: "Reference" }),
    ).toHaveAttribute("href", "/reference");
    expect(within(nav).getByRole("link", { name: "Sign In" })).toHaveAttribute(
      "href",
      "/auth",
    );
    expect(
      within(nav).getByRole("button", {
        name: /^Switch to (dark|light) mode$/,
      }),
    ).toBeInTheDocument();
    expect(
      within(nav).getByRole("button", { name: "Settings" }),
    ).toBeInTheDocument();

    const home = screen.getByRole("link", { name: "Iron Link" });
    expect(home).toHaveAttribute("href", "/");
    expect(home).toHaveAttribute("aria-current", "page");
  });

  it("leaves navigation to the app for someone signed in", () => {
    auth.status = 2; // Authenticated
    renderPage();

    expect(screen.queryByRole("navigation", { name: "Site" })).toBeNull();
    // The phone's nav bar, which the page renders under the shell's rail.
    expect(
      screen.getByRole("button", {
        name: "Open Navigation Menu",
        hidden: true,
      }),
    ).toBeInTheDocument();
  });

  it("sends signed in players to their games", () => {
    auth.status = 2; // Authenticated
    renderPage();

    const games = getLinks("Go to Your Games");
    expect(games).toHaveLength(2);
    for (const link of games) {
      expect(link).toHaveAttribute("href", "/games");
    }
    for (const link of getLinks("Games")) {
      expect(link).toHaveAttribute("href", "/games");
    }
    expect(screen.queryByRole("link", { name: "Start Playing" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Sign In" })).toBeNull();
  });

  it("offers the rules without an account", () => {
    renderPage();

    for (const name of [
      "Reference",
      "Browse the Rules",
      "Browse them all in our reference guide",
    ]) {
      for (const link of getLinks(name)) {
        expect(link).toHaveAttribute("href", "/reference");
      }
    }
  });

  it("links each game to its rules and to its publisher's page", () => {
    renderPage();

    const games = screen.getByRole("region", {
      name: "All Your Favorite Games",
    });
    const cards = [
      ["Ironsworn", "/reference/classic/moves", "ironsworn"],
      ["Starforged", "/reference/starforged/moves", "ironsworn-starforged"],
      ["Sundered Isles", "/reference/sundered_isles/moves", "sundered-isles"],
    ];
    for (const [name, rulesHref, productPage] of cards) {
      const rules = within(games).getByRole("link", { name });
      expect(rules).toHaveAttribute("href", rulesHref);
      expect(rules).toHaveAccessibleDescription("Read the Rules");
      const product = within(games).getByRole("link", {
        // The game's name is there for screen readers alone.
        name: new RegExp(`^Get the Game ?, ${name} `),
      });
      expect(product).toHaveAttribute(
        "href",
        `https://tomkinpress.com/pages/${productPage}`,
      );
      expect(product).toHaveAttribute("target", "_blank");
      expect(product).toHaveAttribute("rel", "noopener noreferrer");
    }
    // The fourth card names no game of its own, so it is not a link.
    expect(within(games).queryByRole("link", { name: "And More" })).toBeNull();
  });

  it("credits the games and links the license and the source", () => {
    renderPage();

    const footerLinks = [
      ["open source", "https://github.com/scottbenton/Iron-Link"],
      ["Source on GitHub", "https://github.com/scottbenton/Iron-Link"],
      ["Ironsworn and Ironsworn: Starforged", "https://www.ironswornrpg.com"],
      [
        "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International license",
        "https://creativecommons.org/licenses/by-nc-sa/4.0/",
      ],
    ];
    for (const [name, href] of footerLinks) {
      const link = screen.getByRole("link", { name: new RegExp(`^${name}`) });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
    }
    expect(
      screen.getByRole("link", { name: "Privacy Policy" }),
    ).toHaveAttribute("href", "/privacy");
  });

  it("shows the sample character, vow, oracle, map and log", () => {
    renderPage();

    // The character's name is on the sheet and nowhere else until they write.
    expect(screen.getByText("Morien Varr")).toBeInTheDocument();
    for (const stat of ["Edge", "Heart", "Iron", "Shadow", "Wits"]) {
      expect(
        screen.getByRole("button", { name: new RegExp(`^Roll ${stat}`) }),
      ).toBeInTheDocument();
    }
    expect(screen.getByText("Find the lost caravan")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Fulfill Your Vow" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Ask the Oracle" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /^A hex map of the Ironlands/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("We reach Hollowmere at dusk. The gate is barred."),
    ).toBeInTheDocument();
  });

  it("rolls a stat, shows the result and announces it", async () => {
    // Every die lands on its highest face: 6 + 3 against two 10s.
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    const createLog = vi.spyOn(useGameLogStore.getState(), "createLog");
    const user = userEvent.setup();
    renderPage();

    const step = getStep("Create a Character");
    expect(within(step).getByText(/^Strong Hit$/i)).toBeInTheDocument();

    await user.click(within(step).getByRole("button", { name: /^Roll Iron/ }));

    expect(within(step).getByText(/^Miss$/i)).toBeInTheDocument();
    expect(within(step).queryByText(/^Strong Hit$/i)).toBeNull();
    expect(useAppState.getState().announcement).toMatch(
      /^Rolled Iron: Miss\. Action die 6 plus 3, total 9\. Challenge dice 10 and 10\./,
    );
    // The roll stays on the page: no roll card pops up and nothing is logged.
    expect(useAppState.getState().visibleRolls).toEqual([]);
    expect(createLog).not.toHaveBeenCalled();
  });

  it("changes a meter, and rolls it at its new value", async () => {
    const user = userEvent.setup();
    renderPage();

    const health = screen.getByRole("group", { name: "Health" });
    const [lower] = within(health).getAllByRole("button");
    await user.click(lower);

    expect(
      within(health).getByRole("button", { name: "Roll Health, +3" }),
    ).toBeInTheDocument();
  });

  it("rolls the vow's progress against the challenge dice", async () => {
    // Three full boxes against two 10s.
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    const user = userEvent.setup();
    renderPage();

    const step = getStep("Swear a Vow");
    expect(within(step).queryByText(/^Miss$/i)).toBeNull();

    await user.click(
      within(step).getByRole("button", { name: "Fulfill Your Vow" }),
    );

    expect(within(step).getByText(/^Miss$/i)).toBeInTheDocument();
    expect(useAppState.getState().announcement).toMatch(
      /^Rolled Fulfill Your Vow, Find the lost caravan: Miss\. Progress 3 against challenge dice 10 and 10\./,
    );
    expect(useAppState.getState().visibleRolls).toEqual([]);
  });

  it("asks the oracle for a new action and theme", async () => {
    // Both d100s land on 1, the first row of each table.
    vi.spyOn(Math, "random").mockReturnValue(0);
    const user = userEvent.setup();
    renderPage();

    const step = getStep("Consult the Oracle");
    expect(within(step).getByText("Follow")).toBeInTheDocument();
    expect(within(step).getByText("Path")).toBeInTheDocument();

    await user.click(
      within(step).getByRole("button", { name: "Ask the Oracle" }),
    );

    expect(within(step).getByText("Scheme")).toBeInTheDocument();
    expect(within(step).getByText("Risk")).toBeInTheDocument();
    expect(within(step).queryByText("Follow")).toBeNull();
    expect(useAppState.getState().announcement).toMatch(
      /^Rolled Action \+ Theme.*Scheme.*Risk/,
    );
    expect(useAppState.getState().visibleRolls).toEqual([]);
  });

  it("adds a written message to the sample log as the sample character", async () => {
    const user = userEvent.setup();
    renderPage();

    const field = screen.getByRole("textbox");
    await user.type(field, "Asha sent us.{Enter}");

    expect(screen.getByText("Asha sent us.")).toBeInTheDocument();
    expect(screen.getAllByText("Morien Varr").length).toBeGreaterThan(1);
  });
});
