import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";

import { reportCaughtError, useSnackbar } from "providers/SnackbarProvider";

import { AssetCardDialog } from "components/datasworn/AssetCardDialog/AssetCardDialog";

import { Button } from "ui/components/Button";
import { Checkbox } from "ui/components/Checkbox";
import { PlusIcon } from "ui/icons";
import { HStack } from "ui/primitives";

import { useAssetsStore } from "stores/assets.store";

import { IAsset } from "services/asset.service";

export interface AssetsSectionHeaderProps {
  gameId: string;
  characterId: string | undefined;
  showAllAbilities: boolean;
  setShowAllAbilities: (showAllAbilities: boolean) => void;
  lastSharedAssetOrder: number;
  lastCharacterAssetOrder: number;
  /**
   * Anyone playing in the game may add to its shared assets. Everyone who
   * may edit a character plays in its game, so this is the wider of the two.
   */
  canAddSharedAssets: boolean;
  /** Only on a sheet whose character the reader may edit. */
  canAddCharacterAssets: boolean;
}

export function AssetSectionHeader(props: AssetsSectionHeaderProps) {
  const {
    gameId,
    characterId,
    showAllAbilities,
    setShowAllAbilities,
    lastSharedAssetOrder,
    lastCharacterAssetOrder,
    canAddSharedAssets,
    canAddCharacterAssets,
  } = props;
  const { t } = useTranslation();

  const [isAssetDialogOpen, setIsAssetDialogOpen] = useState(false);

  const addAsset = useAssetsStore((store) => store.addAsset);

  const { error, success } = useSnackbar();
  const handleAssetSelection = useCallback(
    (
      assetDocument: Omit<IAsset, "order" | "id" | "gameId" | "characterId">,
      shared: boolean,
      name: string,
    ) => {
      // The rules decide whether an asset is shared, so a reader who may only
      // add one kind is told when they pick the other.
      if (!shared && !canAddCharacterAssets) {
        error(
          characterId
            ? t(
                "character.character-sidebar.character-asset-permission-error",
                "You can't change this character, so you can only add shared assets here",
              )
            : t(
                "character.character-sidebar.shared-asset-error",
                "Assets that are not shared can only be added to characters",
              ),
        );
        setIsAssetDialogOpen(false);
        return;
      }
      setIsAssetDialogOpen(false);
      addAsset({
        ...assetDocument,
        gameId: shared ? gameId : null,
        characterId: shared ? null : (characterId ?? null),
        order: shared ? lastSharedAssetOrder + 1 : lastCharacterAssetOrder + 1,
      })
        .then(() => {
          // A shared asset lands in its own section, not the character's.
          if (shared) {
            success(
              t(
                "character.character-sidebar.shared-asset-added",
                "{{name}} added to Shared Assets",
                { name },
              ),
            );
          }
        })
        .catch(reportCaughtError);
    },
    [
      canAddCharacterAssets,
      characterId,
      gameId,
      lastCharacterAssetOrder,
      lastSharedAssetOrder,
      addAsset,
      error,
      success,
      t,
    ],
  );

  return (
    <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
      <Checkbox
        size="sm"
        label={t(
          "character.character-sidebar.expand-assets",
          "Show all abilities",
        )}
        checked={showAllAbilities}
        onCheckedChange={setShowAllAbilities}
      />
      {canAddSharedAssets && (
        <>
          <Button
            size="sm"
            variant="outline"
            startIcon={<PlusIcon />}
            onClick={() => setIsAssetDialogOpen(true)}
          >
            {t("character.character-sidebar.add-assets", "Add Assets")}
          </Button>
          <AssetCardDialog
            open={isAssetDialogOpen}
            handleClose={() => setIsAssetDialogOpen(false)}
            handleAssetSelection={handleAssetSelection}
          />
        </>
      )}
    </HStack>
  );
}
