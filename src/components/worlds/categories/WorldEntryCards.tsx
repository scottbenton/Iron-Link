import { Grid, Stack } from "ui/primitives";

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

// Entries as cards, like a folder in Notes: folder cards first, then note
// cards, each in columns where there is room and one list where there is
// not (a container narrower than 560px).
export function WorldEntryCards(props: WorldEntryCardsProps) {
  const { rows, category, guided, navigation, onDeleted, onError } = props;
  const folders = rows.filter((row) => row.folder);
  const notes = rows.filter((row) => !row.folder);
  const renderRow = ({ entry, subtitle, folder }: WorldEntryCardRow) => (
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
  );
  return (
    <Stack containerType="inline-size" gap="4">
      {folders.length > 0 && (
        <Grid
          as="ul"
          listStyle="none"
          margin="0"
          padding="0"
          gap="2"
          gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 220px), 1fr))"
          css={{
            "@container (max-width: 560px)": { gridTemplateColumns: "1fr" },
          }}
        >
          {folders.map(renderRow)}
        </Grid>
      )}
      {notes.length > 0 && (
        <Grid
          as="ul"
          listStyle="none"
          margin="0"
          padding="0"
          gap="2"
          gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 280px), 1fr))"
          css={{
            "@container (max-width: 560px)": { gridTemplateColumns: "1fr" },
          }}
        >
          {notes.map(renderRow)}
        </Grid>
      )}
    </Stack>
  );
}
