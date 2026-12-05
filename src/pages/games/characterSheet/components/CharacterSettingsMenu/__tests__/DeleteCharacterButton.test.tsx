import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmProvider } from "material-ui-confirm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { pathConfig } from "pages/pathConfig";

import { GamePermission } from "stores/game.store";

import { GameType } from "repositories/game.repository";

import { DeleteCharacterButton } from "../DeleteCharacterButton";

const state = vi.hoisted(() => ({
  characters: {} as Record<string, unknown>,
  gameType: "solo" as string,
  gamePermission: "guide" as string,
  deleteCharacter: vi.fn(),
  deleteGame: vi.fn(),
  navigate: vi.fn(),
}));
vi.mock("react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-router")>()),
  useNavigate: () => state.navigate,
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameId: () => "game-1",
}));
vi.mock("pages/games/gamePageLayout/hooks/usePermissions", () => ({
  useGamePermissions: () => ({
    gameType: state.gameType,
    gamePermission: state.gamePermission,
  }),
}));
vi.mock("../../../hooks/useCharacterId", () => ({
  useCharacterIdOptional: () => "character-1",
}));
vi.mock("stores/gameCharacters.store", () => ({
  useGameCharactersStore: (selector: (store: unknown) => unknown) =>
    selector({
      characters: state.characters,
      deleteCharacter: state.deleteCharacter,
    }),
}));
vi.mock("stores/game.store", async (importOriginal) => ({
  ...(await importOriginal<typeof import("stores/game.store")>()),
  useGameStore: (selector: (store: unknown) => unknown) =>
    selector({ deleteGame: state.deleteGame }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  state.characters = { "character-1": {} };
  state.deleteCharacter.mockResolvedValue(undefined);
  state.deleteGame.mockResolvedValue(undefined);
});

async function deleteCharacter() {
  const user = userEvent.setup();
  render(<DeleteCharacterButton closeMenu={() => {}} />, {
    wrapper: ConfirmProvider,
  });
  await user.click(screen.getByRole("menuitem", { name: "Delete Character" }));
  await user.click(await screen.findByRole("button", { name: "Delete" }));
  return user;
}

describe("Deleting a character", () => {
  it("deletes a solo game with its last character", async () => {
    state.gameType = GameType.Solo;
    state.gamePermission = GamePermission.Guide;
    await deleteCharacter();
    await waitFor(() =>
      expect(state.deleteGame).toHaveBeenCalledExactlyOnceWith("game-1"),
    );
    expect(state.deleteCharacter).toHaveBeenCalledWith("character-1");
    expect(state.navigate).toHaveBeenCalledWith(pathConfig.gameSelect);
  });

  it.each([
    ["Delete game", true],
    ["Keep game", false],
  ])(
    "asks a Guide of a shared game about the game: %s",
    async (choice, deletesGame) => {
      state.gameType = GameType.Coop;
      state.gamePermission = GamePermission.Guide;
      const user = await deleteCharacter();
      await user.click(await screen.findByRole("button", { name: choice }));
      await waitFor(() =>
        expect(state.deleteCharacter).toHaveBeenCalledWith("character-1"),
      );
      if (deletesGame) {
        expect(state.deleteGame).toHaveBeenCalledExactlyOnceWith("game-1");
        expect(state.navigate).toHaveBeenCalledWith(pathConfig.gameSelect);
      } else {
        expect(state.deleteGame).not.toHaveBeenCalled();
        expect(state.navigate).toHaveBeenCalledWith(pathConfig.game("game-1"));
      }
    },
  );

  it("never offers a player to delete a shared game", async () => {
    state.gameType = GameType.Guided;
    state.gamePermission = GamePermission.Player;
    await deleteCharacter();
    await waitFor(() =>
      expect(state.deleteCharacter).toHaveBeenCalledWith("character-1"),
    );
    expect(
      screen.queryByRole("button", { name: "Delete game" }),
    ).not.toBeInTheDocument();
    expect(state.deleteGame).not.toHaveBeenCalled();
    expect(state.navigate).toHaveBeenCalledWith(pathConfig.game("game-1"));
  });

  it("keeps the game while other characters remain", async () => {
    state.gameType = GameType.Coop;
    state.gamePermission = GamePermission.Guide;
    state.characters = { "character-1": {}, "character-2": {} };
    await deleteCharacter();
    await waitFor(() =>
      expect(state.deleteCharacter).toHaveBeenCalledWith("character-1"),
    );
    expect(state.deleteGame).not.toHaveBeenCalled();
  });
});
