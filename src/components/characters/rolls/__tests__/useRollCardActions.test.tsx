import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDataswornTreeStore } from "stores/dataswornTree.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";

import { TestWrapper } from "tests/TestWrapper";
import { RULESETS } from "tests/datasworn/rulesets";

import { CharacterEditPermissions } from "repositories/character.repository";
import { RollResult, RollType } from "repositories/shared.types";

import { ICharacter } from "services/character.service";
import { IStatRoll } from "services/gameLog.service";

import { useRollCardActions } from "../useRollCardActions";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("stores/auth.store", () => ({ useUID: () => "me" }));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameIdOptional: () => "game",
}));
vi.mock("pages/games/characterSheet/hooks/useCharacterId", () => ({
  useCharacterIdOptional: () => "kira",
}));

const initialCharacters = useGameCharactersStore.getState();
const initialTree = useDataswornTreeStore.getState();

const miss = {
  type: RollType.Stat,
  uid: "me",
  characterId: "kira",
  challenge1: 4,
  challenge2: 5,
  result: RollResult.Miss,
  momentumBurned: null,
} as unknown as IStatRoll;

function actionLabels() {
  const { result } = renderHook(() => useRollCardActions(), {
    wrapper: TestWrapper,
  });
  return result.current("roll", miss).map((action) => action.label);
}

beforeEach(() => {
  useGameCharactersStore.setState({
    characters: {
      kira: {
        id: "kira",
        uid: "me",
        momentum: 8,
        debilities: {},
        editPermissions: CharacterEditPermissions.OnlyOwner,
      } as unknown as ICharacter,
    },
  });
});

afterEach(() => {
  useGameCharactersStore.setState(initialCharacters, true);
  useDataswornTreeStore.setState(initialTree, true);
});

describe("burning momentum from a roll", () => {
  it.each([
    ["starforged", "Burn Momentum"],
    ["elegy", "Burn Focus"],
  ] as const)("in %s is %s", (ruleset, label) => {
    useDataswornTreeStore.setState({
      momentumRule: RULESETS[ruleset][0].rules!.momentum!,
    });
    expect(actionLabels()).toContain(label);
  });

  it("is not offered in rules without momentum", () => {
    useDataswornTreeStore.setState({ momentumRule: null });
    expect(actionLabels()).toEqual(["Copy"]);
  });
});
