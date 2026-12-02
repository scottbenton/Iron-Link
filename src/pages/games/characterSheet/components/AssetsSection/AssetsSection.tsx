import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Stack } from "ui/primitives";

import { useGameId } from "pages/games/gamePageLayout/hooks/useGameId";
import { useGamePermissions } from "pages/games/gamePageLayout/hooks/usePermissions";

import { useAssetsStore } from "stores/assets.store";
import { GamePermission } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";

import { IAsset } from "services/asset.service";

import { useCanEditCharacter } from "../../hooks/useCanEditCharacter";
import { useCharacterIdOptional } from "../../hooks/useCharacterId";
import { AssetSectionHeader } from "./AssetSectionHeader";
import { AssetsGroup } from "./AssetsGroup";
import { CharacterAssetsGroup } from "./CharacterAssetsGroup";

function lastOrder(assets: [string, IAsset][]) {
  return assets.length > 0 ? assets[assets.length - 1][1].order : 0;
}

/**
 * The Assets tab. On a character sheet: the game's shared assets, then the
 * character's own. On the game overview: the shared assets, then each
 * character's own under their name.
 */
export function AssetsSection() {
  const { t } = useTranslation();
  const characterId = useCharacterIdOptional();
  const gameId = useGameId();

  // The sheet's character, or every character in the game on the overview,
  // in the order the Characters tab lists them.
  const characters = useGameCharactersStore((store) =>
    characterId
      ? [{ id: characterId, name: store.characters[characterId]?.name }]
      : Object.entries(store.characters).map(([id, character]) => ({
          id,
          name: character.name,
        })),
  );

  // Each character's assets in their order, keyed by character id.
  const assetsByCharacter = useAssetsStore((store) => {
    const grouped: Record<string, [string, IAsset][]> = {};
    Object.entries(store.assets).forEach(([assetId, asset]) => {
      if (!asset.characterId) return;
      grouped[asset.characterId] ??= [];
      grouped[asset.characterId].push([assetId, asset]);
    });
    Object.values(grouped).forEach((assets) =>
      assets.sort(([, a], [, b]) => a.order - b.order),
    );
    return grouped;
  });

  const sortedSharedAssets = useAssetsStore((store) =>
    Object.entries(store.assets)
      .filter(([, asset]) => (gameId ? asset.gameId === gameId : false))
      .sort(([, a], [, b]) => a.order - b.order),
  );

  const sheetCharacterAssets = useMemo(
    () => (characterId ? (assetsByCharacter[characterId] ?? []) : []),
    [assetsByCharacter, characterId],
  );

  const canEditCharacter = useCanEditCharacter();
  // Shared assets belong to the game, so anyone playing in it may change
  // them, as the database allows.
  const canEditShared =
    useGamePermissions().gamePermission !== GamePermission.Viewer;

  const [showAllAbilities, setShowAllAbilities] = useState(false);

  return (
    <Stack gap="6">
      <AssetSectionHeader
        gameId={gameId}
        characterId={characterId}
        showAllAbilities={showAllAbilities}
        setShowAllAbilities={setShowAllAbilities}
        lastCharacterAssetOrder={lastOrder(sheetCharacterAssets)}
        lastSharedAssetOrder={lastOrder(sortedSharedAssets)}
        canAddSharedAssets={canEditShared}
        canAddCharacterAssets={!!characterId && canEditCharacter}
      />
      {sortedSharedAssets.length > 0 && (
        <AssetsGroup
          title={t(
            "character.character-sidebar.shared-assets",
            "Shared Assets",
          )}
          description={t(
            "character.character-sidebar.shared-assets-description",
            "Shared by every character in this game.",
          )}
          assets={sortedSharedAssets}
          canEdit={canEditShared}
          showAllAbilities={showAllAbilities}
        />
      )}
      {characters.map(({ id, name }) => {
        const assets = assetsByCharacter[id];
        if (!assets?.length) return null;
        return (
          <CharacterAssetsGroup
            key={id}
            characterId={id}
            characterName={name}
            assets={assets}
            // Sheet edit controls follow useCanEditCharacter.
            canEdit={characterId ? canEditCharacter : undefined}
            showAllAbilities={showAllAbilities}
          />
        );
      })}
    </Stack>
  );
}
