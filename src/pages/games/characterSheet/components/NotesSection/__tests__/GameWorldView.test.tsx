import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ConfirmProvider } from "ui/components/ConfirmDialog";

import { TestWrapper } from "tests/TestWrapper";

import { WorldsService } from "services/worlds.service";

import { GameWorldView } from "../WorldView/GameWorldView";

// Characterization tests for a world inside a game (slice 17): Guides get a
// Game connection section to change or unlink the world, unlinking asks
// first and closes the world's tabs, and a tab outliving its link says so.

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const mocks = vi.hoisted(() => ({
  isGuide: true,
  gameWorldId: "world-1" as string | undefined,
  closeTabsMatching: vi.fn(),
}));

vi.mock("components/worlds/WorldPanel", () => ({
  WorldPanel: (props: { additionalSettings?: ReactNode }) => (
    <div data-testid="world-panel">{props.additionalSettings}</div>
  ),
}));
vi.mock("../WorldView/LinkWorldDialog", () => ({
  LinkWorldDialog: () => <div role="dialog" aria-label="Link dialog" />,
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameId: () => "game-1",
}));
vi.mock("stores/auth.store", () => ({ useUID: () => "me" }));
vi.mock("stores/game.store", () => ({
  GamePermission: { Guide: "guide", Player: "player" },
  useGameStore: (selector: (state: unknown) => unknown) =>
    selector({ gamePermissions: mocks.isGuide ? "guide" : "player" }),
}));
vi.mock("stores/notes.store", () => ({
  getPlayerNotesFolder: () => undefined,
  useNotesStore: (selector: (state: unknown) => unknown) =>
    selector({
      openItemTab: vi.fn(),
      closeTabsMatching: mocks.closeTabsMatching,
      folderState: { folders: {} },
    }),
}));
vi.mock("../hooks/useGameWorld", () => ({
  useGameWorldId: () => mocks.gameWorldId,
}));

const unlinkGameFromWorld = vi.spyOn(WorldsService, "unlinkGameFromWorld");

beforeEach(() => {
  mocks.isGuide = true;
  mocks.gameWorldId = "world-1";
  mocks.closeTabsMatching.mockClear();
  unlinkGameFromWorld.mockReset();
  unlinkGameFromWorld.mockResolvedValue();
});

function renderView() {
  render(
    <TestWrapper>
      <ConfirmProvider>
        <MemoryRouter>
          <GameWorldView worldId="world-1" />
        </MemoryRouter>
      </ConfirmProvider>
    </TestWrapper>,
  );
}

describe("GameWorldView", () => {
  it("gives Guides the game connection settings", () => {
    renderView();
    expect(screen.getByText("Game connection")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Choose which world this game uses, or unlink it. The world itself is kept.",
      ),
    ).toBeInTheDocument();
  });

  it("keeps the game connection from players", () => {
    mocks.isGuide = false;
    renderView();
    expect(screen.getByTestId("world-panel")).toBeEmptyDOMElement();
  });

  it("opens the link dialog to change the world", async () => {
    const user = userEvent.setup();
    renderView();
    expect(
      screen.queryByRole("dialog", { name: "Link dialog" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Change World" }));
    expect(
      screen.getByRole("dialog", { name: "Link dialog" }),
    ).toBeInTheDocument();
  });

  it("asks before unlinking, then closes the world's tabs", async () => {
    const user = userEvent.setup();
    renderView();

    await user.click(screen.getByRole("button", { name: "Unlink World" }));
    const confirm = await screen.findByRole("alertdialog");
    expect(
      within(confirm).getByText(/The world itself is not deleted/),
    ).toBeInTheDocument();
    expect(
      within(confirm).getByText(
        "Some world fields may roll different oracles.",
      ),
    ).toBeInTheDocument();
    expect(unlinkGameFromWorld).not.toHaveBeenCalled();

    await user.click(
      within(confirm).getByRole("button", { name: "Unlink World" }),
    );
    expect(unlinkGameFromWorld).toHaveBeenCalledWith("game-1");
    await vi.waitFor(() =>
      expect(mocks.closeTabsMatching).toHaveBeenCalledWith("world", "world-1"),
    );
  });

  it("says when the world is no longer linked to the game", () => {
    mocks.gameWorldId = "another";
    renderView();
    expect(screen.getByText("World Unlinked")).toBeInTheDocument();
    expect(
      screen.getByText("This world is no longer linked to this game."),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("world-panel")).not.toBeInTheDocument();
  });
});
