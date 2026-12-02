import { Grid } from "ui/primitives";

import { IWorldCategory } from "services/worldCategories.service";
import { IWorldEntry } from "services/worldEntries.service";

import type { WorldNavigation } from "../worldNavigation";
import { WorldCategoryEntryItem } from "./WorldCategoryEntryItem";

export interface WorldEntryCardRow {
  entry: IWorldEntry;
  subtitle?: string;
  // Holds other entries: drawn as a folder card that opens its Places.
  folder: boolean;
}

export interface WorldEntryCardsProps {
  rows: WorldEntryCardRow[];
  category: IWorldCategory;
  guided: boolean;
  navigation: Pick<WorldNavigation, "getLinkProps">;
  onDeleted: () => void;
  onError: (cause: unknown) => void;
}

// Entries as cards, like a folder in Notes: one grid that flows into as
// many columns as fit, folder cards (entries holding others) first.
export function WorldEntryCards(props: WorldEntryCardsProps) {
  const { rows, category, guided, navigation, onDeleted, onError } = props;
  const ordered = [
    ...rows.filter((row) => row.folder),
    ...rows.filter((row) => !row.folder),
  ];
  return (
    <Grid
      as="ul"
      listStyle="none"
      margin="0"
      padding="0"
      gap="2"
      gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 240px), 1fr))"
    >
      {ordered.map(({ entry, subtitle, folder }) => (
        <WorldCategoryEntryItem
          key={entry.id}
          entry={entry}
          category={category}
          subtitle={subtitle}
          guided={guided}
          onDeleted={onDeleted}
          onError={onError}
          linkProps={navigation.getLinkProps(
            folder
              ? {
                  type: "entry",
                  categoryId: category.id,
                  entryId: entry.id,
                  section: "places",
                }
              : { type: "entry", categoryId: category.id, entryId: entry.id },
          )}
        />
      ))}
    </Grid>
  );
}
