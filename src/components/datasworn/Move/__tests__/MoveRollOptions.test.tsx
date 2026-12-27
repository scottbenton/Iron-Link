/**
 * The rolls a move offers in a game: a button per stat, meter or asset
 * control for each character the reader may roll for, Adds beside them, and
 * a picker of the active progress or special tracks for moves that roll
 * progress.
 */
import { Datasworn } from "@datasworn-community/core";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  MockedFunction,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { useCharacterIdOptional } from "pages/games/characterSheet/hooks/useCharacterId";

import { useAssetsStore } from "stores/assets.store";
import { useAuthStore } from "stores/auth.store";
import { useDataswornTreeStore } from "stores/dataswornTree.store";
import { GamePermission, useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";
import { useTracksStore } from "stores/tracks.store";

import { TestWrapper } from "tests/TestWrapper";
import { RULESETS, loadRules } from "tests/datasworn/rulesets";

import { CharacterEditPermissions } from "repositories/character.repository";
import {
  Difficulty,
  TrackStatus,
  TrackTypes,
} from "repositories/tracks.repository";

import { IAsset } from "services/asset.service";
import { ICharacter } from "services/character.service";
import { ITrack } from "services/tracks.service";

import { MoveRollOptions } from "../MoveRollOptions";

vi.mock("pages/games/characterSheet/hooks/useCharacterId", () => ({
  useCharacterIdOptional: vi.fn(),
  useCharacterId: vi.fn(),
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameIdOptional: () => "game",
  useGameId: () => "game",
}));

// Returns the roll, as the real hook does, so its button can land the die.
const rollStat = vi.fn(() => ({ action: 3 }));
const rollProgress = vi.fn();
const rollSpecial = vi.fn();
vi.mock("pages/games/hooks/useRollStatAndAddToLog", () => ({
  useRollStatAndAddToLog: () => rollStat,
}));
vi.mock("pages/games/hooks/useRollCompleteProgressTrack", () => ({
  useRollCompleteProgressTrack: () => rollProgress,
}));
vi.mock("pages/games/hooks/useRollCompleteSpecialTrack", () => ({
  useRollCompleteSpecialTrack: () => rollSpecial,
}));

const mockCharacterId = useCharacterIdOptional as MockedFunction<
  typeof useCharacterIdOptional
>;

const STARSHIP = "asset:starforged/command_vehicle/starship";
const updateCharacterAdds = vi.fn(() => Promise.resolve());

function character(
  id: string,
  uid: string,
  changes: Partial<ICharacter> = {},
): ICharacter {
  return {
    id,
    uid,
    gameId: "game",
    name: id === "kai" ? "Kai" : "Ash",
    stats: { edge: 1, heart: 2, iron: 3, shadow: 1, wits: 2 },
    conditionMeters: { health: 5, spirit: 4, supply: 3 },
    momentum: 2,
    adds: 0,
    specialTracks: { quests_legacy: { value: 12, completed: false } },
    editPermissions: CharacterEditPermissions.OnlyOwner,
    ...changes,
  } as unknown as ICharacter;
}

function track(
  id: string,
  label: string,
  created: number,
  type = TrackTypes.Vow,
): ITrack {
  return {
    id,
    label,
    type,
    value: created * 4,
    status: TrackStatus.Active,
    difficulty: Difficulty.Dangerous,
    createdDate: new Date(2026, 0, created),
  } as unknown as ITrack;
}

function getMove(moveId: string) {
  const move = useDataswornTreeStore.getState().moves.moveMap[moveId];
  if (!move) throw new Error(`No move ${moveId}`);
  return move;
}

function renderMove(moveId: string) {
  return render(<MoveRollOptions move={getMove(moveId)} />, {
    wrapper: TestWrapper,
  });
}

beforeAll(() => {
  // Starforged alone: Sundered Isles replaces the starship and some moves.
  loadRules(RULESETS.starforged.slice(0, 1));
});

beforeEach(() => {
  vi.clearAllMocks();
  mockCharacterId.mockReturnValue(undefined);
  useAuthStore.setState({ uid: "me" });
  useGameStore.setState({
    gamePermissions: GamePermission.Player,
    game: undefined,
  });
  useGameCharactersStore.setState({
    characters: { kai: character("kai", "me"), ash: character("ash", "other") },
    updateCharacterAdds,
  });
  useAssetsStore.setState({ assets: {} });
  useTracksStore.setState({ tracks: {} });
});

describe("MoveRollOptions", () => {
  it("offers your own characters' stats off a sheet, under their names", async () => {
    const user = userEvent.setup();
    renderMove("move:starforged/adventure/face_danger");

    expect(screen.getByText("Kai")).toBeInTheDocument();
    expect(screen.queryByText("Ash")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /edge/i })).toHaveLength(1);

    // Buttons capitalize the rules' lower case names; the roll keeps them.
    const edge = screen.getByRole("button", { name: /Edge/ });
    await user.click(edge);
    expect(rollStat).toHaveBeenCalledWith(
      expect.objectContaining({
        statId: "edge",
        statLabel: "edge",
        statModifier: 1,
        moveId: "move:starforged/adventure/face_danger",
        adds: 0,
        momentum: 2,
        characterId: "kai",
      }),
    );
  });

  it("offers the sheet's character, without a name, when you can edit it", () => {
    mockCharacterId.mockReturnValue("ash");
    useGameCharactersStore.setState((state) => {
      state.characters.ash = character("ash", "other", {
        editPermissions: CharacterEditPermissions.AllPlayers,
      });
    });
    renderMove("move:starforged/adventure/face_danger");

    expect(screen.queryByText("Ash")).not.toBeInTheDocument();
    expect(screen.queryByText("Kai")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /edge/i })).toHaveLength(1);
  });

  it("offers nothing on a sheet you can't edit", () => {
    mockCharacterId.mockReturnValue("ash");
    renderMove("move:starforged/adventure/face_danger");

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("changes the character's adds", async () => {
    const user = userEvent.setup();
    renderMove("move:starforged/adventure/face_danger");

    // Adds sits on its own line, before the roll buttons.
    const addOne = screen.getByRole("button", { name: /add 1 to adds/i });
    const edge = screen.getByRole("button", { name: /edge/i });
    expect(
      addOne.compareDocumentPosition(edge) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    await user.click(addOne);
    expect(updateCharacterAdds).toHaveBeenCalledWith("kai", 1);
  });

  it("rolls a shared meter with the game's value", async () => {
    const user = userEvent.setup();
    useGameStore.setState({
      game: { conditionMeters: { supply: 5 } } as never,
    });
    renderMove("move:starforged/recover/repair");

    const [characterSupply] = screen.getAllByRole("button", {
      name: /supply/i,
    });
    await user.click(characterSupply);
    expect(rollStat).toHaveBeenCalledWith(
      expect.objectContaining({ statId: "supply", statModifier: 5 }),
    );
  });

  it("rolls an asset's control with its default value", async () => {
    const user = userEvent.setup();
    const ship: IAsset = {
      id: "ship",
      dataswornAssetId: STARSHIP,
      order: 0,
      characterId: "kai",
      gameId: null,
      enabledAbilities: {},
      controlValues: {},
      optionValues: {},
    };
    useAssetsStore.setState({ assets: { ship } });
    renderMove("move:starforged/suffer/withstand_damage");

    await user.click(screen.getByRole("button", { name: /integrity/i }));
    expect(rollStat).toHaveBeenCalledWith(
      expect.objectContaining({
        statId: "integrity",
        statLabel: "Starship's Integrity",
        statModifier: 5,
        characterId: "kai",
      }),
    );
  });

  it("picks among the active tracks of the move's type, newest first", async () => {
    const user = userEvent.setup();
    useTracksStore.setState({
      tracks: {
        old: track("old", "Avenge my kin", 1),
        newer: track("newer", "Find the ship", 2),
        done: {
          ...track("done", "Done already", 3),
          status: TrackStatus.Completed,
        },
        journey: track("journey", "To the Forge", 4, TrackTypes.Journey),
      },
    });
    renderMove("move:starforged/quest/fulfill_your_vow");

    // With more than one, nothing is chosen until the player picks.
    expect(
      screen.queryByRole("button", { name: /roll fulfill your vow/i }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("combobox", { name: "Iron Vow" }));
    expect(
      screen.getAllByRole("option").map((option) => option.textContent),
    ).toEqual(["Find the ship", "Avenge my kin"]);
    await user.click(screen.getByRole("option", { name: "Avenge my kin" }));

    expect(
      screen.getByRole("progressbar", { name: "Avenge my kin" }),
    ).toHaveAttribute("aria-valuenow", "4");
    expect(screen.getByText("Dangerous")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", {
        name: "Roll Fulfill Your Vow: Avenge my kin",
      }),
    );
    expect(rollProgress).toHaveBeenLastCalledWith(
      TrackTypes.Vow,
      "Avenge my kin",
      4,
      "move:starforged/quest/fulfill_your_vow",
    );
  });

  it("chooses a lone track already, and says when there is none", async () => {
    const user = userEvent.setup();
    useTracksStore.setState({
      tracks: { only: track("only", "Find the ship", 2) },
    });
    const { unmount } = renderMove("move:starforged/quest/fulfill_your_vow");

    expect(
      screen.getByRole("combobox", { name: "Iron Vow" }),
    ).toHaveTextContent("Find the ship");
    await user.click(
      screen.getByRole("button", {
        name: "Roll Fulfill Your Vow: Find the ship",
      }),
    );
    expect(rollProgress).toHaveBeenCalledWith(
      TrackTypes.Vow,
      "Find the ship",
      8,
      "move:starforged/quest/fulfill_your_vow",
    );
    unmount();

    useTracksStore.setState({ tracks: {} });
    renderMove("move:starforged/quest/fulfill_your_vow");
    expect(screen.getByText("No active Iron Vow to roll.")).toBeInTheDocument();
  });

  it("picks the legacy track a legacy move rolls", async () => {
    const user = userEvent.setup();
    renderMove("move:starforged/legacy/continue_a_legacy");

    await user.click(screen.getByRole("combobox", { name: "Legacy track" }));
    expect(screen.getAllByRole("option")).toHaveLength(3);
    await user.click(screen.getByRole("option", { name: "Quests" }));
    await user.click(
      screen.getByRole("button", { name: "Roll Continue a Legacy: Quests" }),
    );
    expect(rollSpecial).toHaveBeenCalledWith(
      "quests_legacy",
      "Quests",
      12,
      "move:starforged/legacy/continue_a_legacy",
    );
  });
});

describe("MoveRollOptions in an Ironsworn game", () => {
  beforeAll(() => {
    loadRules(RULESETS.classic);
  });

  it("rolls Write Your Epilogue with the character's bonds", async () => {
    const user = userEvent.setup();
    useGameCharactersStore.setState({
      characters: {
        kai: character("kai", "me", {
          specialTracks: { bonds: { value: 22 } },
        }),
      },
    });
    renderMove("move:classic/relationship/write_your_epilogue");

    await user.click(
      screen.getByRole("button", { name: "Roll Write Your Epilogue: Bonds" }),
    );
    expect(rollSpecial).toHaveBeenCalledWith(
      "bonds",
      "Bonds",
      22,
      "move:classic/relationship/write_your_epilogue",
    );
  });

  it("renders nothing for a move whose only track the rules lack", () => {
    const move = {
      ...getMove("move:classic/relationship/write_your_epilogue"),
      trigger: {
        text: "",
        conditions: [
          { method: "player_choice", roll_options: [{ using: "renown" }] },
        ],
      },
    } as unknown as Datasworn.AnyMove;
    render(<MoveRollOptions move={move} />, { wrapper: TestWrapper });

    expect(screen.queryByText("Kai")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
