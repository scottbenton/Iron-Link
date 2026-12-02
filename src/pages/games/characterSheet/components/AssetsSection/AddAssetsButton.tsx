import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";

import { reportCaughtError, useSnackbar } from "providers/SnackbarProvider";

import { AssetCardDialog } from "components/datasworn/AssetCardDialog/AssetCardDialog";

import { Button } from "ui/components/Button";
import { PlusIcon } from "ui/icons";

import { useAssetsStore } from "stores/assets.store";

import { IAsset } from "services/asset.service";

export interface AddAssetsButtonProps {
  gameId: string;
  characterId: string | undefined;
  lastSharedAssetOrder: number;
  lastCharacterAssetOrder: number;
  /** Only on a sheet whose character the reader may edit. */
  canAddCharacterAssets: boolean;
  /**
   * Whether shared assets are told apart: off in a solo game with one
   * character, where every asset is that character's to use.
   */
  markShared: boolean;
  size?: "sm" | "md";
}

/** Add Assets and the picker it opens; the rules decide where each one goes. */
export function AddAssetsButton(props: AddAssetsButtonProps) {
  const {
    gameId,
    characterId,
    lastSharedAssetOrder,
    lastCharacterAssetOrder,
    canAddCharacterAssets,
    markShared,
    size = "sm",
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
          if (shared && markShared) {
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
      markShared,
      addAsset,
      error,
      success,
      t,
    ],
  );

  return (
    <>
      <Button
        size={size}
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
        markShared={markShared}
      />
    </>
  );
}
