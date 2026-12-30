import { act, renderHook } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";
import { useAssetsStore } from "stores/assets.store";
import { useAuthStore } from "stores/auth.store";
import { GamePermission, useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";
import { useGameLogStore } from "stores/gameLog.store";
import { useNotesStore } from "stores/notes.store";

import { TestWrapper } from "tests/TestWrapper";
import { RULESETS, loadRules } from "tests/datasworn/rulesets";

import { CharacterEditPermissions } from "repositories/character.repository";
import { GameType } from "repositories/game.repository";
import { ReadPermissions } from "repositories/shared.types";

import type { ICharacter } from "services/character.service";
import { GamePlayerRole } from "services/game.service";
import type { INote } from "services/notes.service";

import { useNoteRolls } from "../hooks/useNoteRolls";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("lib/audio.lib", () => ({}));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameId: () => "game",
  useGameIdOptional: () => "game",
}));
vi.mock("pages/games/characterSheet/hooks/useCharacterId", () => ({
  useCharacterIdOptional: () => undefined,
}));

const FACE_DANGER = "move:starforged/adventure/face_danger";
const ACTION = "oracle_rollable:starforged/core/action";

const createLog = vi.fn();
const showError = vi.fn();
vi.mock("providers/SnackbarProvider", async (original) => ({
  ...(await original<typeof import("providers/SnackbarProvider")>()),
  useSnackbar: () => ({ error: showError }),
}));

function character(id: string, uid: string, name: string): ICharacter {
  return {
    id,
    uid,
    name,
    gameId: "game",
    stats: { edge: 1, heart: 2, iron: 3, shadow: 1, wits: 2 },
    conditionMeters: {},
    momentum: 2,
    adds: 1,
    specialTracks: {},
    editPermissions: CharacterEditPermissions.OnlyOwner,
  } as unknown as ICharacter;
}

function setNote(readPermissions: ReadPermissions, creator = "me") {
  useNotesStore.setState((state) => {
    state.noteState.notes = {
      note: { id: "note", readPermissions, creator } as unknown as INote,
    };
  });
}

function setRole(gameType: GameType, gamePermissions: GamePermission) {
  const role =
    gamePermissions === GamePermission.Guide
      ? GamePlayerRole.Guide
      : GamePlayerRole.Player;
  useGameStore.setState({
    game: { gameType } as never,
    gamePermissions,
    gamePlayers: { me: { role } } as never,
  });
}

const getRolls = () =>
  renderHook(() => useNoteRolls("note"), {
    wrapper: TestWrapper,
  }).result.current();

beforeAll(() => loadRules(RULESETS.starforged.slice(0, 1)));

beforeEach(() => {
  vi.clearAllMocks();
  createLog.mockResolvedValue("log");
  useAuthStore.setState({ uid: "me" });
  useGameLogStore.setState({ createLog });
  useAssetsStore.setState({ assets: {} });
  useAppState.setState({ visibleRolls: [] });
  useGameCharactersStore.setState({
    characters: {
      kai: character("kai", "me", "Kai"),
      ash: character("ash", "other", "Ash"),
    },
    updateCharacterAdds: vi.fn(() => Promise.resolve()),
  });
  setNote(ReadPermissions.AllPlayers);
  setRole(GameType.Guided, GamePermission.Player);
});

describe("useNoteRolls", () => {
  it("offers a move's stats for this person's own characters", () => {
    const choices = getRolls().getMoveChoices(FACE_DANGER);
    expect(new Set(choices.map((c) => c.characterName))).toEqual(
      new Set(["Kai"]),
    );
    expect(choices.map((c) => [c.option.label, c.option.value])).toEqual([
      ["Edge", 1],
      ["Heart", 2],
      ["Iron", 3],
      ["Shadow", 1],
      ["Wits", 2],
    ]);
  });

  it("logs a move for its character, then says the roll is saved", async () => {
    const onSaved = vi.fn();
    const rolls = getRolls();
    const [edge] = rolls.getMoveChoices(FACE_DANGER);
    await act(async () =>
      rolls.rollMove(FACE_DANGER, edge, { hidden: false, onSaved }),
    );
    const [logId, log] = createLog.mock.calls[0];
    expect(log).toMatchObject({
      moveId: FACE_DANGER,
      statKey: "edge",
      characterId: "kai",
      adds: 1,
      guidesOnly: false,
    });
    expect(onSaved).toHaveBeenCalledWith(logId);
  });

  it("says when a roll couldn't be saved", async () => {
    createLog.mockRejectedValue(new Error("offline"));
    const onSaved = vi.fn();
    const rolls = getRolls();
    await act(
      async () => void rolls.rollOracle(ACTION, { hidden: false, onSaved }),
    );
    expect(onSaved).not.toHaveBeenCalled();
    expect(showError).toHaveBeenCalledOnce();
  });

  it.each([
    ["a note only Guides read", ReadPermissions.OnlyGuides, "other", false],
    ["their own private note", ReadPermissions.OnlyAuthor, "me", false],
    ["a note shared with Guides", ReadPermissions.GuidesAndAuthor, "me", false],
    ["a secret", ReadPermissions.AllPlayers, "me", true],
  ])(
    "keeps a Guide's rolls in %s from players",
    async (_, readPermissions, creator, hidden) => {
      setRole(GameType.Guided, GamePermission.Guide);
      setNote(readPermissions, creator);
      const rolls = getRolls();
      await act(
        async () =>
          void rolls.rollOracle(ACTION, { hidden, onSaved: () => {} }),
      );
      expect(createLog.mock.calls[0][1].guidesOnly).toBe(true);
    },
  );

  it.each([
    [
      "a Guide's roll in a note players read",
      GameType.Guided,
      GamePermission.Guide,
      ReadPermissions.AllPlayers,
    ],
    [
      "a player's roll in their private note",
      GameType.Guided,
      GamePermission.Player,
      ReadPermissions.OnlyAuthor,
    ],
    [
      "a co-op game's rolls",
      GameType.Coop,
      GamePermission.Guide,
      ReadPermissions.OnlyAuthor,
    ],
  ])("shows everyone %s", async (_, gameType, permission, readPermissions) => {
    setRole(gameType, permission);
    setNote(readPermissions);
    const rolls = getRolls();
    await act(
      async () =>
        void rolls.rollOracle(ACTION, { hidden: false, onSaved: () => {} }),
    );
    expect(createLog.mock.calls[0][1].guidesOnly).toBe(false);
  });
});
