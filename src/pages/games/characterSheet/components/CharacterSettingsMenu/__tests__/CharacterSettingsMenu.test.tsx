/**
 * The character's settings menu and the game page's Theme dialog,
 * for the sheet's owner, a player it is shared with and a viewer.
 */
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GameThemeDialog } from "pages/games/gamePageLayout/GameSettings/GameThemeDialog";

import { useAppThemeStore } from "stores/appTheme.store";
import { useDataswornTreeStore } from "stores/dataswornTree.store";
import { GamePermission, useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";
import { useMenuState } from "stores/menuState";

import { TestWrapper } from "tests/TestWrapper";

import { CharacterEditPermissions } from "repositories/character.repository";
import { GameType } from "repositories/game.repository";
import { ColorScheme } from "repositories/shared.types";

import { ICharacter } from "services/character.service";

import { CharacterMenuDialogs } from "../CharacterMenuDialogs";
import { CharacterSettingsMenu } from "../CharacterSettingsMenu";

const session = vi.hoisted(() => ({ uid: "me" }));
const deleteCharacter = vi.hoisted(() => vi.fn());
const deleteGame = vi.hoisted(() => vi.fn());
const setColorScheme = vi.hoisted(() => vi.fn(() => Promise.resolve()));

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("stores/auth.store", () => ({ useUID: () => session.uid }));
vi.mock("services/user.service", () => ({ UserService: { setColorScheme } }));
vi.mock("pages/games/characterSheet/hooks/useCharacterId", () => ({
  useCharacterId: () => "kira",
  useCharacterIdOptional: () => "kira",
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameId: () => "game",
  useGameIdOptional: () => "game",
}));
vi.mock("../useDeleteCharacter", () => ({
  useDeleteCharacter: () => deleteCharacter,
}));
vi.mock("pages/games/overviewSheet/gameSettings/useDeleteGame", () => ({
  useDeleteGame: () => deleteGame,
}));

const updateCharacterColorScheme = vi.fn(() => Promise.resolve());
const updateGameColorScheme = vi.fn(() => Promise.resolve());
const updateCharacterName = vi.fn(() => Promise.resolve());
const updateCharacterPortrait = vi.fn(() => Promise.resolve());
const removeCharacterPortrait = vi.fn(() => Promise.resolve());
const updateCharacterStats = vi.fn(() => Promise.resolve());
const updateCharacterEditPermissions = vi.fn(() => Promise.resolve());

const initialGame = useGameStore.getState();
const initialCharacters = useGameCharactersStore.getState();
const initialMenu = useMenuState.getState();
const initialAppTheme = useAppThemeStore.getState();
const initialTree = useDataswornTreeStore.getState();

function setGame(
  gameType = GameType.Coop,
  gamePermissions = GamePermission.Player,
) {
  useGameStore.setState({
    gamePermissions,
    game: { id: "game", name: "Ashfall", gameType, colorScheme: null },
    updateGameColorScheme,
  } as unknown as Partial<ReturnType<typeof useGameStore.getState>>);
}

function setCharacter(changes: Partial<ICharacter> = {}) {
  useGameCharactersStore.setState({
    updateCharacterColorScheme,
    updateCharacterName,
    updateCharacterPortrait,
    removeCharacterPortrait,
    updateCharacterStats,
    updateCharacterEditPermissions,
    characters: {
      kira: {
        id: "kira",
        uid: "me",
        gameId: "game",
        name: "Kira",
        colorScheme: null,
        editPermissions: CharacterEditPermissions.OnlyOwner,
        ...changes,
      } as unknown as ICharacter,
    },
  });
}

beforeEach(() => {
  // jsdom has no PointerEvent, which Base UI's radios press with.
  window.PointerEvent ??= MouseEvent as unknown as typeof PointerEvent;
  session.uid = "me";
  setGame();
  setCharacter();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  useGameStore.setState(initialGame, true);
  useGameCharactersStore.setState(initialCharacters, true);
  useMenuState.setState(initialMenu, true);
  useAppThemeStore.setState(initialAppTheme, true);
  useDataswornTreeStore.setState(initialTree, true);
});

function renderMenu() {
  return render(
    <MemoryRouter>
      <CharacterSettingsMenu />
    </MemoryRouter>,
    { wrapper: TestWrapper },
  );
}

async function openMenu() {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Character Settings" }));
  return { user, menu: await screen.findByRole("menu") };
}

describe("the character settings menu", () => {
  it("offers the owner every setting and opens each one's dialog", async () => {
    renderMenu();
    const { user, menu } = await openMenu();

    expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual([
      "Change Name or Portrait",
      "Update Stats",
      "Edit Access",
      "Change Theme",
      "Delete Character",
    ]);

    await user.click(within(menu).getByRole("menuitem", { name: /Theme/ }));
    expect(useMenuState.getState().isThemeDialogOpen).toBe(true);
  });

  it("opens the name, stats and access dialogs", async () => {
    renderMenu();
    let { user, menu } = await openMenu();
    await user.click(
      within(menu).getByRole("menuitem", { name: "Change Name or Portrait" }),
    );
    expect(useMenuState.getState().isCharacterDetailsDialogOpen).toBe(true);

    ({ user, menu } = await openMenu());
    await user.click(
      within(menu).getByRole("menuitem", { name: "Update Stats" }),
    );
    expect(useMenuState.getState().isCharacterStatsDialogOpen).toBe(true);

    ({ user, menu } = await openMenu());
    await user.click(
      within(menu).getByRole("menuitem", { name: "Edit Access" }),
    );
    expect(useMenuState.getState().isCharacterEditAccessDialogOpen).toBe(true);
  });

  it("adds the game's settings in a solo game, which has no overview", async () => {
    setGame(GameType.Solo, GamePermission.Guide);
    renderMenu();
    const { menu } = await openMenu();

    expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual([
      "Change Name or Portrait",
      "Update Stats",
      // The only character: Delete Game covers it.
      "Change Theme",
      "Edit Game Name",
      "Edit Rulesets",
      "Delete Game",
    ]);
  });

  it("deletes the game from the only character's menu", async () => {
    setGame(GameType.Solo, GamePermission.Guide);
    renderMenu();
    const { user, menu } = await openMenu();

    await user.click(
      within(menu).getByRole("menuitem", { name: "Delete Game" }),
    );
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("Delete Ashfall?");
    await user.click(
      within(dialog).getByRole("button", { name: "Delete Game" }),
    );
    await waitFor(() => expect(deleteGame).toHaveBeenCalledTimes(1));
    expect(deleteCharacter).not.toHaveBeenCalled();
  });

  it("leaves Edit Access and Delete to the owner", async () => {
    session.uid = "bram";
    setCharacter({ editPermissions: CharacterEditPermissions.AllPlayers });
    renderMenu();
    const { menu } = await openMenu();

    expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual(["Change Name or Portrait", "Update Stats", "Change Theme"]);
  });

  it("isn't there for someone who can't edit the sheet", () => {
    session.uid = "someone-else";
    renderMenu();

    expect(
      screen.queryByRole("button", { name: "Character Settings" }),
    ).not.toBeInTheDocument();
  });

  it("deletes the character after confirming", async () => {
    renderMenu();
    const { user, menu } = await openMenu();

    await user.click(
      within(menu).getByRole("menuitem", { name: "Delete Character" }),
    );
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("Delete Kira?");
    await user.click(
      within(dialog).getByRole("button", { name: "Delete Character" }),
    );
    await waitFor(() => expect(deleteCharacter).toHaveBeenCalledTimes(1));
  });
});

describe("the Theme dialog", () => {
  function openThemeDialog() {
    useMenuState.setState({ isThemeDialogOpen: true });
    render(
      <MemoryRouter>
        <GameThemeDialog />
      </MemoryRouter>,
      { wrapper: TestWrapper },
    );
    return screen.findByRole("dialog", { name: "Theme" });
  }

  async function pick(rowName: string, scheme: RegExp) {
    const user = userEvent.setup();
    const dialog = await screen.findByRole("dialog", { name: "Theme" });
    const change = within(dialog).getByRole("button", {
      name: `Change theme for ${rowName}`,
    });
    if (change.getAttribute("aria-expanded") !== "true") {
      await user.click(change);
    }
    await user.click(
      within(
        within(dialog).getByRole("radiogroup", { name: new RegExp(rowName) }),
      ).getByRole("radio", { name: scheme }),
    );
    return { user, dialog };
  }

  it("saves the character's theme and closes", async () => {
    await openThemeDialog();
    const { user, dialog } = await pick("Kira", /myriad/i);
    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expect(updateCharacterColorScheme).toHaveBeenCalledWith(
        "kira",
        ColorScheme.Myriad,
      ),
    );
    expect(updateGameColorScheme).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(useMenuState.getState().isThemeDialogOpen).toBe(false),
    );
  });

  it("lets a Guide save the game's theme", async () => {
    setGame(GameType.Coop, GamePermission.Guide);
    await openThemeDialog();
    const { user, dialog } = await pick("Ashfall", /cinder/i);
    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expect(updateGameColorScheme).toHaveBeenCalledWith(
        "game",
        ColorScheme.Cinder,
      ),
    );
  });

  it("puts a solo game's only character's theme on the game", async () => {
    setGame(GameType.Solo, GamePermission.Guide);
    const dialog = await openThemeDialog();
    expect(
      within(dialog).queryByRole("button", { name: "Change theme for Kira" }),
    ).not.toBeInTheDocument();

    const { user } = await pick("Ashfall", /cinder/i);
    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expect(updateGameColorScheme).toHaveBeenCalledWith(
        "game",
        ColorScheme.Cinder,
      ),
    );
    expect(updateCharacterColorScheme).not.toHaveBeenCalled();
  });

  it("clears a theme the solo character kept, so the game's shows", async () => {
    setGame(GameType.Solo, GamePermission.Guide);
    setCharacter({ colorScheme: ColorScheme.Gloaming });
    await openThemeDialog();
    const { user, dialog } = await pick("Ashfall", /cinder/i);
    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expect(updateCharacterColorScheme).toHaveBeenCalledWith("kira", null),
    );
    expect(updateGameColorScheme).toHaveBeenCalledWith(
      "game",
      ColorScheme.Cinder,
    );
  });

  it("shows a player the game's theme without letting them change it", async () => {
    const dialog = await openThemeDialog();
    expect(
      within(dialog).queryByRole("button", {
        name: "Change theme for Ashfall",
      }),
    ).not.toBeInTheDocument();
    expect(dialog).toHaveTextContent(
      "Only the game's Guides can change its theme.",
    );
  });

  it("saves the Everywhere theme on the person's account", async () => {
    await openThemeDialog();
    const { user, dialog } = await pick("Your app theme", /sunrise/i);
    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expect(setColorScheme).toHaveBeenCalledWith("me", ColorScheme.Default),
    );
    expect(useAppThemeStore.getState().appTheme).toBe(ColorScheme.Default);
  });
});

describe("the character's dialogs", () => {
  function renderDialogs() {
    return render(
      <MemoryRouter>
        <CharacterMenuDialogs />
      </MemoryRouter>,
      { wrapper: TestWrapper },
    );
  }

  it("renames the character from the name field", async () => {
    const user = userEvent.setup();
    useMenuState.setState({ isCharacterDetailsDialogOpen: true });
    renderDialogs();
    const dialog = await screen.findByRole("dialog");
    const name = within(dialog).getByRole("textbox", { name: "Name" });
    await user.clear(name);
    await user.type(name, "Kira Vale{Enter}");
    await waitFor(() =>
      expect(updateCharacterName).toHaveBeenCalledWith("kira", "Kira Vale"),
    );
    await waitFor(() =>
      expect(useMenuState.getState().isCharacterDetailsDialogOpen).toBe(false),
    );
    // A character with no portrait keeps none: renaming saves only the name.
    expect(updateCharacterPortrait).not.toHaveBeenCalled();
    expect(removeCharacterPortrait).not.toHaveBeenCalled();
  });

  it("saves the stats the dialog changed", async () => {
    const user = userEvent.setup();
    useDataswornTreeStore.setState({
      statRules: {
        edge: { label: "Edge" },
        heart: { label: "Heart" },
      } as never,
    });
    setCharacter({ stats: { edge: 1, heart: 2 } });
    useMenuState.setState({ isCharacterStatsDialogOpen: true });
    renderDialogs();
    const dialog = await screen.findByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: /add 1 to edge/i }),
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Save Changes" }),
    );
    expect(updateCharacterStats).toHaveBeenCalledWith("kira", {
      edge: 2,
      heart: 2,
    });
    expect(useMenuState.getState().isCharacterStatsDialogOpen).toBe(false);
  });

  it("saves who can edit the sheet", async () => {
    const user = userEvent.setup();
    useMenuState.setState({ isCharacterEditAccessDialogOpen: true });
    renderDialogs();
    const dialog = await screen.findByRole("dialog");
    const group = within(dialog).getByRole("radiogroup", {
      name: "Who can edit this sheet?",
    });
    expect(within(group).getByRole("radio", { name: "Only Me" })).toBeChecked();
    await user.click(within(group).getByRole("radio", { name: "All Players" }));
    await user.click(
      within(dialog).getByRole("button", { name: "Save Changes" }),
    );
    expect(updateCharacterEditPermissions).toHaveBeenCalledWith(
      "kira",
      CharacterEditPermissions.AllPlayers,
    );
    expect(useMenuState.getState().isCharacterEditAccessDialogOpen).toBe(false);
  });

  it("closes without saving on Cancel", async () => {
    const user = userEvent.setup();
    useMenuState.setState({ isCharacterEditAccessDialogOpen: true });
    renderDialogs();
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(useMenuState.getState().isCharacterEditAccessDialogOpen).toBe(false);
    expect(updateCharacterEditPermissions).not.toHaveBeenCalled();
  });
});
