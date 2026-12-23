import { useTranslation } from "react-i18next";

import { useCharacterAccess } from "stores/gameCharacters.store";

import { IAsset } from "services/asset.service";

import { AssetsGroup } from "./AssetsGroup";

export interface CharacterAssetsGroupProps {
  characterId: string;
  characterName: string | undefined;
  assets: [string, IAsset][];
  /** Whether the reader may edit them; worked out from the character when unset. */
  canEdit?: boolean;
  markShared: boolean;
  showAllAbilities: boolean;
}

/** One character's own assets, under the character's name. */
export function CharacterAssetsGroup(props: CharacterAssetsGroupProps) {
  const {
    characterId,
    characterName,
    assets,
    canEdit,
    markShared,
    showAllAbilities,
  } = props;
  const { t } = useTranslation();
  const access = useCharacterAccess(characterId);

  return (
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
      items={assets.map(([id, asset]) => ({
        id,
        asset,
        canEdit: canEdit ?? access.canEdit,
      }))}
      markShared={markShared}
      showAllAbilities={showAllAbilities}
    />
  );
}
