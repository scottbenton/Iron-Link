import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Stack } from "ui/primitives";

import { useGameId } from "pages/games/gamePageLayout/hooks/useGameId";

import { useAssetsStore } from "stores/assets.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";

import { filterObject } from "lib/filterObject";

import { useCanEditCharacter } from "../../hooks/useCanEditCharacter";
import { useCharacterIdOptional } from "../../hooks/useCharacterId";
import { AssetSectionHeader } from "./AssetSectionHeader";
import { AssetsGroup } from "./AssetsGroup";

export function AssetsSection() {
  const { t } = useTranslation();
  const characterId = useCharacterIdOptional();
  const gameId = useGameId();
  const characterName = useGameCharactersStore((store) =>
    characterId ? store.characters[characterId]?.name : undefined,
  );

  const sortedCharacterAssets = useAssetsStore((store) => {
    return Object.entries(
      characterId
        ? filterObject(
            store.assets,
            (asset) => asset.characterId === characterId,
          )
        : {},
    ).sort(([, a], [, b]) => {
      return a.order - b.order;
    });
  });
  const lastCharacterAssetOrder = useMemo(() => {
    if (sortedCharacterAssets.length !== 0) {
      return sortedCharacterAssets[sortedCharacterAssets.length - 1][1].order;
    }
    return 0;
  }, [sortedCharacterAssets]);

  const sortedSharedAssets = useAssetsStore((store) => {
    return Object.entries(
      filterObject(store.assets, (asset) =>
        gameId ? asset.gameId === gameId : false,
      ),
    ).sort(([, a], [, b]) => {
      return a.order - b.order;
    });
  });
  const lastSharedAssetOrder = useMemo(() => {
    if (sortedSharedAssets.length !== 0) {
      return sortedSharedAssets[sortedSharedAssets.length - 1][1].order;
    }
    return 0;
  }, [sortedSharedAssets]);

  const canEditCharacter = useCanEditCharacter();

  const [showAllAbilities, setShowAllAbilities] = useState(false);

  return (
    <Stack gap="6">
      <AssetSectionHeader
        gameId={gameId}
        characterId={characterId}
        showAllAbilities={showAllAbilities}
        setShowAllAbilities={setShowAllAbilities}
        lastCharacterAssetOrder={lastCharacterAssetOrder}
        lastSharedAssetOrder={lastSharedAssetOrder}
        canEditCharacter={canEditCharacter}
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
          canEdit={canEditCharacter}
          showAllAbilities={showAllAbilities}
        />
      )}
      {sortedCharacterAssets.length > 0 && (
        <AssetsGroup
          title={
            characterName
              ? t(
                  "character.character-sidebar.named-character-assets",
                  "{{name}}'s Assets",
                  { name: characterName },
                )
              : t(
                  "character.character-sidebar.character-assets",
                  "Character Assets",
                )
          }
          assets={sortedCharacterAssets}
          canEdit={canEditCharacter}
          showAllAbilities={showAllAbilities}
        />
      )}
    </Stack>
  );
}
