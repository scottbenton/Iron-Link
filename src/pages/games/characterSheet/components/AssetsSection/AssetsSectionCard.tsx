import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { AssetCard } from "components/datasworn/AssetCard";

import { useConfirm } from "ui/components/ConfirmDialog";
import { IconButton } from "ui/components/IconButton";
import { TrashIcon } from "ui/icons";

import { useAsset } from "hooks/datasworn/useAsset";

import { useAssetsStore } from "stores/assets.store";

import { IAsset } from "services/asset.service";

export interface AssetsSectionCardProps {
  canEditCharacter: boolean;
  assetId: string;
  assetDocument: IAsset;
  showUnavailableAbilities: boolean;
}

function AssetsSectionCardUnMemoized(props: AssetsSectionCardProps) {
  const { canEditCharacter, assetId, assetDocument, showUnavailableAbilities } =
    props;
  const isShared = !!assetDocument.gameId;
  const { t } = useTranslation();
  const assetName = useAsset(assetDocument.dataswornAssetId)?.name;

  const toggleAssetAbility = useAssetsStore(
    (store) => store.toggleAssetAbility,
  );
  const handleAssetAbilityToggle = useCallback(
    (abilityIndex: number, checked: boolean) => {
      toggleAssetAbility(assetId, abilityIndex, checked).catch(() => {});
    },
    [assetId, toggleAssetAbility],
  );

  const updateAssetOption = useAssetsStore((store) => store.updateAssetOption);
  const handleAssetOptionChange = useCallback(
    (assetOptionKey: string, value: string) => {
      updateAssetOption(assetId, assetOptionKey, value).catch(() => {});
    },
    [assetId, updateAssetOption],
  );

  const updateAssetControl = useAssetsStore(
    (store) => store.updateAssetControl,
  );
  const handleAssetControlChange = useCallback(
    (controlKey: string, controlValue: boolean | string | number) => {
      updateAssetControl(assetId, controlKey, controlValue).catch(() => {});
    },
    [assetId, updateAssetControl],
  );

  const confirm = useConfirm();
  const deleteAsset = useAssetsStore((store) => store.deleteAsset);
  const handleDeleteAsset = useCallback(() => {
    confirm({
      title: t(
        "character.character-sidebar.delete-asset-dialog-title",
        "Delete Asset",
      ),
      // A shared asset is one record for the whole game.
      description: isShared
        ? t(
            "character.character-sidebar.delete-shared-asset-dialog-description",
            "This shared asset will be removed for every character in the game.",
          )
        : t(
            "character.character-sidebar.delete-asset-dialog-description",
            "Are you sure you want to delete this asset?",
          ),
      confirmationText: t("common.delete", "Delete"),
    })
      .then(({ confirmed }) => {
        if (!confirmed) return;
        deleteAsset(assetId).catch(() => {});
      })
      .catch(() => {});
  }, [confirm, t, isShared, assetId, deleteAsset]);

  return (
    <AssetCard
      showSharedIcon
      // Under its group's h3.
      headingAs="h4"
      headerActions={
        canEditCharacter && (
          <IconButton
            size="sm"
            label={
              assetName
                ? t(
                    "character.character-sidebar.delete-named-asset",
                    "Delete {{name}}",
                    { name: assetName },
                  )
                : t(
                    "character.character-sidebar.delete-asset-dialog-title",
                    "Delete Asset",
                  )
            }
            onClick={handleDeleteAsset}
          >
            <TrashIcon />
          </IconButton>
        )
      }
      assetId={assetDocument.dataswornAssetId}
      assetDocument={assetDocument}
      onAssetAbilityToggle={
        canEditCharacter ? handleAssetAbilityToggle : undefined
      }
      onAssetOptionChange={
        canEditCharacter ? handleAssetOptionChange : undefined
      }
      onAssetControlChange={
        canEditCharacter ? handleAssetControlChange : undefined
      }
      hideUnavailableAbilities={!showUnavailableAbilities}
    />
  );
}
export const AssetsSectionCard = React.memo(AssetsSectionCardUnMemoized);
