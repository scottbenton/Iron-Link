import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useSecondScreenStore } from "stores/secondScreen.store";

import { TestWrapper } from "tests/TestWrapper";

import { SecondScreenSectionSettings } from "../SecondScreenSection";

// Pins the second screen settings: the character sidebar toggle, the
// preview of the display and the explainer.

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameId: () => "game-1",
}));

const setAreAllCharactersVisible = vi.fn();
const initial = useSecondScreenStore.getState();

beforeEach(() => {
  useSecondScreenStore.setState({
    areAllCharactersVisible: false,
    setAreAllCharactersVisible,
  });
});

afterEach(() => {
  vi.clearAllMocks();
  useSecondScreenStore.setState(initial, true);
});

function renderSettings(hideTitle?: boolean) {
  return render(
    <TestWrapper>
      <SecondScreenSectionSettings hideTitle={hideTitle} />
    </TestWrapper>,
  );
}

describe("SecondScreenSectionSettings", () => {
  it("shows the character sidebar from the second screen", async () => {
    renderSettings();
    expect(
      screen.getByRole("heading", { name: "Second Screen" }),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Show Character Sidebar" }),
    );
    expect(setAreAllCharactersVisible).toHaveBeenCalledWith("game-1", true);
  });

  it("offers to hide the sidebar while it shows", () => {
    useSecondScreenStore.setState({ areAllCharactersVisible: true });
    renderSettings(true);
    expect(
      screen.queryByRole("heading", { name: "Second Screen" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Hide Character Sidebar" }),
    ).toBeInTheDocument();
  });

  it("previews the display and offers its link", () => {
    renderSettings();
    expect(screen.getByTitle("Second screen preview")).toHaveAttribute(
      "src",
      `${window.location.origin}/games/game-1/display`,
    );
    expect(
      screen.getByRole("button", { name: /Copy Second Screen Link/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "How to use the second screen" }),
    ).toBeInTheDocument();
  });
});
