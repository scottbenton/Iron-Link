import { useId } from "react";

import { SectionHeading } from "ui/layout";
import { Grid, Stack } from "ui/primitives";

import { IAsset } from "services/asset.service";

import { AssetsSectionCard } from "./AssetsSectionCard";

export interface AssetsGroupItem {
  id: string;
  asset: IAsset;
  /** Whether the reader may change this asset. */
  canEdit: boolean;
}

export interface AssetsGroupProps {
  /** The group's heading; without one the cards stand alone. */
  title?: string;
  /** Where the assets come from, under the title. */
  description?: string;
  items: AssetsGroupItem[];
  /** Whether shared assets are told apart (see `AddAssetsButton`). */
  markShared: boolean;
  showAllAbilities: boolean;
}

/**
 * One set of assets, under its own heading when given one (the game's shared
 * assets, or one character's), so a reader can tell where each card comes
 * from.
 */
export function AssetsGroup(props: AssetsGroupProps) {
  const { title, description, items, markShared, showAllAbilities } = props;
  const headingId = useId();

  // As many cards to a row as fit at 300px.
  const grid = (
    <Grid
      gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 300px), 1fr))"
      gap="3"
    >
      {items.map(({ id, asset, canEdit }) => (
        <AssetsSectionCard
          key={id}
          canEditCharacter={canEdit}
          assetId={id}
          assetDocument={asset}
          markShared={markShared}
          showUnavailableAbilities={showAllAbilities}
          headingAs={title ? "h4" : "h3"}
        />
      ))}
    </Grid>
  );

  if (!title) return grid;

  return (
    <Stack gap="3" as="section" aria-labelledby={headingId}>
      <SectionHeading
        id={headingId}
        title={title}
        description={description}
        as="h3"
      />
      {grid}
    </Stack>
  );
}
