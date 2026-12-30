import { Datasworn } from "@datasworn-community/core";
import { useMemo } from "react";

import { Surface } from "ui/components/Surface";
import { Stack } from "ui/primitives";

import { useCharacterIdOptional } from "pages/games/characterSheet/hooks/useCharacterId";
import { useGameIdOptional } from "pages/games/gamePageLayout/hooks/useGameId";

import { useAssetsStore } from "stores/assets.store";
import { useUID } from "stores/auth.store";
import { useDataswornTree } from "stores/dataswornTree.store";
import { useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";

import { filterObject } from "lib/filterObject";

import { IAsset } from "services/asset.service";

import { AssetEnhancements } from "./AssetEnhancements";
import { ProgressRolls } from "./RollOptions";
import { CharacterRollOptions } from "./RollOptions/CharacterRollOptions";
import { extractRollOptions } from "./RollOptions/extractRollOptions";
import { getRollableCharacters } from "./RollOptions/getRollableCharacters";

export interface MoveRollOptions {
  move: Datasworn.AnyMove;
}

export function MoveRollOptions(props: MoveRollOptions) {
  const { move } = props;
  const uid = useUID();
  const optionalCharacterId = useCharacterIdOptional();
  const optionalGameId = useGameIdOptional();

  const gamePermission = useGameStore((store) => store.gamePermissions);

  const characterData = useGameCharactersStore((store) =>
    getRollableCharacters({
      characters: store.characters,
      uid,
      gamePermission,
      sheetCharacterId: optionalCharacterId,
    }),
  );

  const characterAssets = useAssetsStore((store) => {
    const characterAssets: Record<string, Record<string, IAsset>> = {};
    Object.entries(store.assets).forEach(([assetId, asset]) => {
      if (asset.characterId && characterData[asset.characterId]) {
        if (!characterAssets[asset.characterId]) {
          characterAssets[asset.characterId] = {};
        }
        characterAssets[asset.characterId][assetId] = asset;
      }
    });
    return characterAssets;
  });
  const gameAssets = useAssetsStore((store) =>
    filterObject(store.assets, (asset) =>
      optionalGameId ? asset.gameId === optionalGameId : false,
    ),
  );
  const gameConditionMeters = useGameStore(
    (store) => store.game?.conditionMeters ?? {},
  );

  const dataswornTree = useDataswornTree();

  const rollOptions = useMemo(
    () =>
      extractRollOptions(
        move,
        gameAssets,
        characterData,
        characterAssets,
        dataswornTree,
      ),
    [move, gameAssets, characterData, characterAssets, dataswornTree],
  );

  const hasOptions =
    !!rollOptions.visibleProgressTrack ||
    Object.keys(rollOptions.sharedEnhancements).length > 0 ||
    Object.keys(rollOptions.character).length > 0;
  if (!hasOptions) return null;

  // Every way to roll the move sits in one well above its text: the tracks
  // it rolls, what assets add, and each character's stats. The well is a
  // radius step under the open move's card (lg), so it nests inside it.
  return (
    <Surface tone="inset" radius="md" padding="md">
      <Stack gap="4">
        {rollOptions.visibleProgressTrack && (
          <ProgressRolls
            moveId={move._id}
            moveName={move.name}
            trackType={rollOptions.visibleProgressTrack}
          />
        )}
        <AssetEnhancements enhancements={rollOptions.sharedEnhancements} />
        {Object.entries(rollOptions.character).map(
          ([rollOptionCharacterId, characterRollOptions]) => (
            <CharacterRollOptions
              key={rollOptionCharacterId}
              move={move}
              // Off a sheet, each character's rolls show under its name.
              showName={!optionalCharacterId}
              characterId={rollOptionCharacterId}
              characterData={characterData[rollOptionCharacterId]}
              characterAssets={characterAssets[rollOptionCharacterId] ?? {}}
              rollOptions={characterRollOptions}
              gameAssets={gameAssets}
              gameConditionMeters={gameConditionMeters}
            />
          ),
        )}
      </Stack>
    </Surface>
  );
}
