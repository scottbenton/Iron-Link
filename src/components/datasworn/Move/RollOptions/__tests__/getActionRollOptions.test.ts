import { expect, it } from "vitest";

import { useDataswornTreeStore } from "stores/dataswornTree.store";

import { i18n } from "i18n/config";

import { RULESETS, loadRules } from "tests/datasworn/rulesets";

import { IAsset } from "services/asset.service";

import { CharacterRollOptionState } from "../common.types";
import { extractRollOptions } from "../extractRollOptions";
import { getActionRollOptions } from "../getActionRollOptions";

it("offers the game's supply and the flagship's for Improved Sick Bay's Aid Wounded", () => {
  loadRules(RULESETS.starforged);
  const { moves, activeRules, statRules, conditionMeterRules } =
    useDataswornTreeStore.getState();
  const kai: CharacterRollOptionState = {
    name: "Kai",
    stats: {},
    conditionMeters: {},
    adds: 0,
    momentum: 2,
    specialTracks: {},
  };
  const flagship: IAsset = {
    id: "ship",
    dataswornAssetId: "asset:sundered_isles/command_vehicle/flagship",
    order: 0,
    characterId: null,
    gameId: "game",
    enabledAbilities: {},
    controlValues: { supply: 4 },
    optionValues: {},
  };
  const { character } = extractRollOptions(
    moves.moveMap[
      "asset.ability.move:sundered_isles/module/improved_sick_bay.0.aid_wounded"
    ],
    { ship: flagship },
    { kai },
    {},
    activeRules,
  );

  const options = getActionRollOptions(
    character.kai.actionRolls,
    {
      character: kai,
      assets: { ship: flagship },
      gameConditionMeters: { supply: 2 },
      stats: statRules,
      conditionMeters: conditionMeterRules,
      tree: activeRules,
    },
    i18n.t,
  );
  expect(options.map(({ label, value }) => [label, value])).toEqual([
    ["Supply", 2],
    ["Flagship's Supply (hold)", 4],
  ]);
});
