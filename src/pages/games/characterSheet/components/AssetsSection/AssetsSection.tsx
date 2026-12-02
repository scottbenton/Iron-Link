import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { CardsIcon } from "ui/icons";
import { EmptyState } from "ui/layout";
import { Stack } from "ui/primitives";

import { useGameId } from "pages/games/gamePageLayout/hooks/useGameId";
import { useGamePermissions } from "pages/games/gamePageLayout/hooks/usePermissions";
import { useSortedGameCharacters } from "pages/games/gamePageLayout/hooks/useSortedGameCharacters";

import { useAssetsStore } from "stores/assets.store";
import { GamePermission } from "stores/game.store";
import {
  useCharacterAccess,
  useGameCharactersStore,
} from "stores/gameCharacters.store";

import { GameType } from "repositories/game.repository";

import { IAsset } from "services/asset.service";

import { useCanEditCharacter } from "../../hooks/useCanEditCharacter";
import { useCharacterIdOptional } from "../../hooks/useCharacterId";
import { AddAssetsButton } from "./AddAssetsButton";
import { AssetSectionHeader } from "./AssetSectionHeader";
import { AssetsGroup } from "./AssetsGroup";
import { CharacterAssetsGroup } from "./CharacterAssetsGroup";

function lastOrder(assets: [string, IAsset][]) {
  return assets.length > 0 ? assets[assets.length - 1][1].order : 0;
}

/**
 * The Assets tab. On a character sheet: the character's own assets, then
 * the game's shared ones. On the game overview: the shared assets, then each
 * character's own under their name. A solo game with one character has no
 * one to share with, so its assets are one list. Add Assets is offered on
 * a character sheet only.
 */
export function AssetsSection() {
  const { t } = useTranslation();
  const characterId = useCharacterIdOptional();
  const gameId = useGameId();
  const { gameType, gamePermission } = useGamePermissions();

  // The sheet's character, or every character in the game on the overview,
  // in the order the game's tabs list them.
  const sortedCharacters = useSortedGameCharacters();
  const sheetCharacterName = useGameCharactersStore((store) =>
    characterId ? store.characters[characterId]?.name : undefined,
  );
  const characters = characterId
    ? [{ id: characterId, name: sheetCharacterName }]
    : sortedCharacters;
  const characterIds = useGameCharactersStore((store) =>
    Object.keys(store.characters),
  );
  const markShared = gameType !== GameType.Solo || characterIds.length > 1;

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
  const loading = useAssetsStore((store) => store.loading);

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
  const canEditShared = gamePermission !== GamePermission.Viewer;
  // In a one-character solo game, that character's rights on the overview.
  const onlyCharacterAccess = useCharacterAccess(
    markShared ? undefined : characterIds[0],
  );

  const [showAllAbilities, setShowAllAbilities] = useState(false);

  const charactersWithAssets = characters.filter(
    ({ id }) => assetsByCharacter[id]?.length,
  );
  const isEmpty =
    sortedSharedAssets.length === 0 && charactersWithAssets.length === 0;

  // Assets are added from a character sheet, never the game overview.
  const addButton = (size: "sm" | "md") =>
    characterId &&
    canEditShared && (
      <AddAssetsButton
        gameId={gameId}
        characterId={characterId}
        lastCharacterAssetOrder={lastOrder(sheetCharacterAssets)}
        lastSharedAssetOrder={lastOrder(sortedSharedAssets)}
        canAddCharacterAssets={canEditCharacter}
        markShared={markShared}
        size={size}
      />
    );

  if (isEmpty) {
    if (loading) return null;
    return (
      <EmptyState
        size="sm"
        icon={<CardsIcon />}
        message={t("character.character-sidebar.no-assets", "No assets yet")}
        action={addButton("md")}
      />
    );
  }

  let groups;
  if (!markShared) {
    // One list: the character's own assets, then the shared ones.
    const canEditOwn = characterId
      ? canEditCharacter
      : onlyCharacterAccess.canEdit;
    groups = (
      <AssetsGroup
        items={[
          ...charactersWithAssets.flatMap(({ id: ownerId }) =>
            assetsByCharacter[ownerId].map(([id, asset]) => ({
              id,
              asset,
              canEdit: canEditOwn,
            })),
          ),
          ...sortedSharedAssets.map(([id, asset]) => ({
            id,
            asset,
            canEdit: canEditShared,
          })),
        ]}
        markShared={false}
        showAllAbilities={showAllAbilities}
      />
    );
  } else {
    const sharedGroup = sortedSharedAssets.length > 0 && (
      <AssetsGroup
        title={t("character.character-sidebar.shared-assets", "Shared Assets")}
        description={t(
          "character.character-sidebar.shared-assets-description",
          "Shared by every character in this game.",
        )}
        items={sortedSharedAssets.map(([id, asset]) => ({
          id,
          asset,
          canEdit: canEditShared,
        }))}
        markShared
        showAllAbilities={showAllAbilities}
      />
    );
    const characterGroups = charactersWithAssets.map(({ id, name }) => (
      <CharacterAssetsGroup
        key={id}
        characterId={id}
        characterName={name}
        assets={assetsByCharacter[id]}
        // Sheet edit controls follow useCanEditCharacter.
        canEdit={characterId ? canEditCharacter : undefined}
        markShared
        showAllAbilities={showAllAbilities}
      />
    ));
    // A sheet leads with its character's own assets; the overview with the
    // game's shared ones.
    groups = characterId ? (
      <>
        {characterGroups}
        {sharedGroup}
      </>
    ) : (
      <>
        {sharedGroup}
        {characterGroups}
      </>
    );
  }

  return (
    <Stack gap="6">
      <AssetSectionHeader
        showAllAbilities={showAllAbilities}
        setShowAllAbilities={setShowAllAbilities}
        addButton={addButton("sm")}
      />
      {groups}
    </Stack>
  );
}
