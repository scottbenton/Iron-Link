import { useId } from "react";

import { SectionHeading } from "ui/layout";
import { Grid, Stack } from "ui/primitives";

import { IAsset } from "services/asset.service";

import { AssetsSectionCard } from "./AssetsSectionCard";

export interface AssetsGroupProps {
  title: string;
  /** Where the assets come from, under the title. */
  description?: string;
  assets: [string, IAsset][];
  canEdit: boolean;
  showAllAbilities: boolean;
}

/**
 * One set of assets under its own heading (the game's shared assets, or one
 * character's), so a reader can tell where each card comes from.
 */
export function AssetsGroup(props: AssetsGroupProps) {
  const { title, description, assets, canEdit, showAllAbilities } = props;
  const headingId = useId();

  return (
    <Stack gap="3" as="section" aria-labelledby={headingId}>
      <SectionHeading
        id={headingId}
        title={title}
        description={description}
        as="h3"
      />
      {/* As many cards to a row as fit at 300px. */}
      <Grid
        gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 300px), 1fr))"
        gap="3"
      >
        {assets.map(([assetId, assetDocument]) => (
          <AssetsSectionCard
            key={assetId}
            canEditCharacter={canEdit}
            assetId={assetId}
            assetDocument={assetDocument}
            showUnavailableAbilities={showAllAbilities}
          />
        ))}
      </Grid>
    </Stack>
  );
}
