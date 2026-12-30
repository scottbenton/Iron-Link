import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";
import { useMenuState } from "stores/menuState";

import { useGameSettingsContribution } from "../useGameSettingsContribution";

const state = vi.hoisted(() => ({
  gameId: "game-1" as string | undefined,
  game: { name: "The Forsaken" } as { name: string } | undefined,
  gamePermissions: "guide" as string | null,
  gameType: "solo",
  characters: { a: {} } as Record<string, unknown>,
  characterId: undefined as string | undefined,
  characterName: "Kira",
  canEdit: false,
  isOwner: false,
  playSoundOnLog: true,
  setPlaySoundOnLog: vi.fn(),
  deleteCharacter: vi.fn(),
  deleteGame: vi.fn(),
  tier: "wide",
  onCreatePage: false,
}));

vi.mock("stores/game.store", () => ({
  GamePermission: { Guide: "guide", Player: "player", Viewer: "viewer" },
  useGameStore: (selector: (store: typeof state) => unknown) => selector(state),
}));
vi.mock("stores/gameCharacters.store", () => ({
  useGameCharactersStore: (selector: (store: typeof state) => unknown) =>
    selector(state),
  useGameCharacter: (selector: (character: { name: string }) => unknown) =>
    selector({ name: state.characterName }),
}));
vi.mock("stores/gameLog.store", () => ({
  useGameLogStore: (selector: (store: typeof state) => unknown) =>
    selector(state),
}));
vi.mock("repositories/game.repository", () => ({
  GameType: { Solo: "solo", Coop: "co-op", Guided: "guided" },
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameIdOptional: () => state.gameId,
}));
vi.mock("pages/games/gamePageLayout/hooks/useGamePageTier", () => ({
  useGamePageTier: () => state.tier,
}));
vi.mock("pages/games/gamePageLayout/hooks/useIsOnCharacterCreatePage", () => ({
  useIsOnCharacterCreatePage: () => state.onCreatePage,
}));
vi.mock("pages/games/gamePageLayout/hooks/usePermissions", () => ({
  useGamePermissions: () => ({
    gamePermission: state.gamePermissions,
    gameType: state.gameType,
  }),
}));
vi.mock("pages/games/characterSheet/hooks/useCharacterId", () => ({
  useCharacterIdOptional: () => state.characterId,
}));
vi.mock("pages/games/characterSheet/hooks/useCanEditCharacter", () => ({
  useCanEditCharacter: () => state.canEdit,
}));
vi.mock("pages/games/characterSheet/hooks/useIsOwnerOfCharacter", () => ({
  useIsOwnerOfCharacter: () => state.isOwner,
}));
vi.mock(
  "pages/games/characterSheet/components/CharacterSettingsMenu/useDeleteCharacter",
  () => ({ useDeleteCharacter: () => state.deleteCharacter }),
);
vi.mock("pages/games/overviewSheet/gameSettings/useDeleteGame", () => ({
  useDeleteGame: () => state.deleteGame,
}));
// The Game Log's column has its own tests; here it only has to be carried.
const gameLog = vi.hoisted(() => ({
  column: "end" as const,
  columnNames: { start: "Character", main: "Notes", end: "Reference" },
  onColumnChange: () => {},
  sheetFirstColumn: "reference" as const,
  sheetFirstColumnNames: { reference: "Reference", tabs: "Center Tabs" },
  onSheetFirstColumnChange: () => {},
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameLogColumnSetting", () => ({
  useGameLogColumnSetting: () => gameLog,
}));

beforeEach(() => {
  state.gameId = "game-1";
  state.game = { name: "The Forsaken" };
  state.gamePermissions = "guide";
  state.gameType = "solo";
  state.characters = { a: {} };
  state.characterId = undefined;
  state.canEdit = false;
  state.isOwner = false;
  state.tier = "wide";
  state.onCreatePage = false;
  useMenuState.setState({
    isThemeDialogOpen: false,
    isGameNameDialogOpen: false,
    isSecondScreenDialogOpen: false,
  });
});

afterEach(() => {
  cleanup();
  useAppState.setState({ practiceRolls: false });
});

describe("useGameSettingsContribution", () => {
  it("adds nothing until the game has loaded", () => {
    state.game = undefined;
    const { result } = renderHook(() => useGameSettingsContribution());
    expect(result.current).toBeNull();
  });

  it("gives a Guide the game's settings and its theme", () => {
    const { result } = renderHook(() => useGameSettingsContribution());
    expect(result.current?.game).toEqual({
      name: "The Forsaken",
      isGuide: true,
      solo: true,
      characterCount: 1,
      secondScreen: false,
    });
    expect(result.current?.character).toBeUndefined();

    act(() => result.current?.onSelect("theme"));
    expect(useMenuState.getState().isThemeDialogOpen).toBe(true);
    act(() => result.current?.onSelect("gameName"));
    expect(useMenuState.getState().isGameNameDialogOpen).toBe(true);
  });

  it("carries the Game Log's column", () => {
    const { result } = renderHook(() => useGameSettingsContribution());
    expect(result.current?.gameLog).toBe(gameLog);
  });

  it("opens the second screen's settings, for phones", () => {
    const { result } = renderHook(() => useGameSettingsContribution());
    act(() => result.current?.onSelect("secondScreen"));
    expect(useMenuState.getState().isSecondScreenDialogOpen).toBe(true);
  });

  it("adds the open character the person can edit, and its theme", () => {
    state.characterId = "a";
    state.canEdit = true;
    state.isOwner = true;
    const { result, rerender } = renderHook(() =>
      useGameSettingsContribution(),
    );
    // The game's only character: Delete Game covers it.
    expect(result.current?.character).toEqual({
      name: "Kira",
      isOwner: true,
      deleteTakesGame: true,
    });
    state.characters = { a: {}, b: {} };
    rerender();
    expect(result.current?.character?.deleteTakesGame).toBe(false);

    // One Theme dialog covers the character, the game and the app.
    act(() => result.current?.onSelect("theme"));
    expect(useMenuState.getState().isThemeDialogOpen).toBe(true);
  });

  it("leaves out a character the person can't edit", () => {
    state.characterId = "a";
    state.gamePermissions = "viewer";
    state.gameType = "guided";
    const { result } = renderHook(() => useGameSettingsContribution());
    expect(result.current?.character).toBeUndefined();
    expect(result.current?.game?.isGuide).toBe(false);
  });

  it("carries Practice Rolls on a phone, outside Add Character", () => {
    state.tier = "phone";
    const { result, rerender } = renderHook(() =>
      useGameSettingsContribution(),
    );
    expect(result.current?.practiceRolls).toBe(false);
    act(() => result.current?.onPracticeRollsChange?.(true));
    expect(useAppState.getState().practiceRolls).toBe(true);
    expect(result.current?.practiceRolls).toBe(true);

    // Wider, the page tabs have it. Nothing on Add Character rolls.
    state.tier = "compact";
    rerender();
    expect(result.current?.practiceRolls).toBeUndefined();
    state.tier = "phone";
    state.onCreatePage = true;
    rerender();
    expect(result.current?.practiceRolls).toBeUndefined();
  });

  it("keeps the same contribution across renders", () => {
    const { result, rerender } = renderHook(() =>
      useGameSettingsContribution(),
    );
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});
