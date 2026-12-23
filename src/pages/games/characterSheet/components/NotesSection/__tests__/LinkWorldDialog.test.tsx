import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ConfirmProvider } from "ui/components/ConfirmDialog";

import { TestWrapper } from "tests/TestWrapper";

import { type IUsersWorld, WorldsService } from "services/worlds.service";

import { LinkWorldDialog } from "../WorldView/LinkWorldDialog";

// Characterization tests for linking a world to a game (slice 17): only
// worlds the user owns or edits are offered, sorted by name; changing a
// linked world asks first; and with nothing to link the dialog opens on
// creating a world.

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const mocks = vi.hoisted(() => ({
  worlds: {} as Record<string, IUsersWorld>,
  loading: false,
  currentWorldId: undefined as string | undefined,
  openItemTab: vi.fn(),
  closeTabsMatching: vi.fn(),
}));

vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameId: () => "game-1",
}));
vi.mock("stores/game.store", () => ({
  useGameStore: (selector: (state: unknown) => unknown) =>
    selector({
      game: {
        rulesets: { starforged: true },
        expansions: {},
        playset: {},
      },
    }),
}));
vi.mock("stores/notes.store", () => ({
  useNotesStore: (selector: (state: unknown) => unknown) =>
    selector({
      openItemTab: mocks.openItemTab,
      closeTabsMatching: mocks.closeTabsMatching,
    }),
}));
vi.mock("stores/users.worlds.store", () => ({
  useLoadUsersWorlds: () => {},
  useUsersWorlds: (selector: (state: unknown) => unknown) =>
    selector({ worlds: mocks.worlds, loading: mocks.loading }),
}));
vi.mock("../hooks/useGameWorld", () => ({
  useGameWorldId: () => mocks.currentWorldId,
}));

const linkGameToWorld = vi.spyOn(WorldsService, "linkGameToWorld");

function world(
  id: string,
  name: string,
  role: IUsersWorld["role"],
  settingKey: string | null = null,
): IUsersWorld {
  return { id, name, role, settingKey } as IUsersWorld;
}

beforeEach(() => {
  mocks.worlds = {
    b: world("b", "Bramble", "editor"),
    a: world("a", "Ashfall", "owner", "world:starforged/forge"),
    c: world("c", "Cinder", null),
    d: world("d", "Dross", "viewer" as IUsersWorld["role"]),
  };
  mocks.loading = false;
  mocks.currentWorldId = undefined;
  mocks.openItemTab.mockClear();
  mocks.closeTabsMatching.mockClear();
  linkGameToWorld.mockReset();
  linkGameToWorld.mockResolvedValue({} as never);
});

function renderDialog() {
  const onClose = vi.fn();
  render(
    <TestWrapper>
      <ConfirmProvider>
        <LinkWorldDialog open onClose={onClose} />
      </ConfirmProvider>
    </TestWrapper>,
  );
  return { onClose };
}

const worldButton = (name: string) =>
  screen.getByRole("button", { name: new RegExp(`^${name}`) });

describe("LinkWorldDialog", () => {
  it("offers the worlds the user owns or edits, by name", () => {
    renderDialog();

    const dialog = screen.getByRole("dialog", { name: "Link a World" });
    expect(
      within(dialog).getByText("Some world fields may roll different oracles."),
    ).toBeInTheDocument();
    expect(within(dialog).getByText("Add an existing world")).toBeVisible();
    const names = within(dialog)
      .getAllByRole("button")
      .map((button) => button.textContent);
    expect(names.indexOf("AshfallThe Forge")).toBeLessThan(
      names.indexOf("BrambleNo setting"),
    );
    expect(
      within(dialog).queryByRole("button", { name: /Cinder/ }),
    ).not.toBeInTheDocument();
    expect(
      within(dialog).queryByRole("button", { name: /Dross/ }),
    ).not.toBeInTheDocument();
    expect(
      within(dialog).getByRole("button", { name: "Create a new World" }),
    ).toBeInTheDocument();
  });

  it("links a world and opens it", async () => {
    const user = userEvent.setup();
    const { onClose } = renderDialog();

    await user.click(worldButton("Ashfall"));

    expect(linkGameToWorld).toHaveBeenCalledWith("game-1", "a");
    await vi.waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocks.openItemTab).toHaveBeenCalledWith({
      type: "world",
      id: "a",
      replaceCurrent: false,
      disallowDuplicates: true,
    });
    expect(mocks.closeTabsMatching).not.toHaveBeenCalled();
  });

  it("asks before changing the linked world, and closes the old one", async () => {
    const user = userEvent.setup();
    mocks.currentWorldId = "old";
    const { onClose } = renderDialog();

    expect(
      screen.getByRole("dialog", { name: "Change World" }),
    ).toBeInTheDocument();
    await user.click(worldButton("Bramble"));
    const confirm = await screen.findByRole("alertdialog");
    expect(
      within(confirm).getByText(/Link "Bramble" to this game instead\?/),
    ).toBeInTheDocument();
    expect(linkGameToWorld).not.toHaveBeenCalled();

    await user.click(
      within(confirm).getByRole("button", { name: "Change World" }),
    );
    expect(linkGameToWorld).toHaveBeenCalledWith("game-1", "b");
    await vi.waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocks.closeTabsMatching).toHaveBeenCalledWith("world", "old");
  });

  it("switches to creating a world and back", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(
      screen.getByRole("button", { name: "Create a new World" }),
    );
    expect(
      screen.getByRole("dialog", { name: "Create a World" }),
    ).toBeInTheDocument();
    // Only the game's rules are offered.
    expect(
      screen.getAllByRole("radio").map((radio) => radio.textContent),
    ).toEqual([
      expect.stringContaining("The Forge"),
      expect.stringContaining("Blank World"),
    ]);
    // The form's own Cancel goes back to the list.
    expect(screen.getAllByRole("button", { name: "Cancel" })).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(
      screen.getByRole("dialog", { name: "Link a World" }),
    ).toBeInTheDocument();
  });

  it("opens on creating a world when there is nothing to link", async () => {
    const user = userEvent.setup();
    mocks.worlds = { c: world("c", "Cinder", null) };
    const { onClose } = renderDialog();

    expect(
      screen.getByRole("dialog", { name: "Create a World" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("shows progress while the worlds load", () => {
    mocks.loading = true;
    renderDialog();
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("closes on Cancel", async () => {
    const user = userEvent.setup();
    const { onClose } = renderDialog();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalled();
  });
});
