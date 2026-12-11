import { Box } from "ui/primitives";

import { IWorldCategory } from "services/worldCategories.service";
import { IWorldEntry } from "services/worldEntries.service";

import type { WorldNavigation } from "../worldNavigation";
import type { WorldEntryCardRow } from "./WorldEntryCards";
import { WorldEntryListRow } from "./WorldEntryListRow";
import { hasWorldEntryBranches } from "./worldEntryBranch";

export interface WorldEntryListProps {
  rows: Pick<WorldEntryCardRow, "entry" | "subtitle">[];
  // The entries inside each entry; leave out for a flat list.
  tree?: Record<string, IWorldEntry[]>;
  subtitleOf: (entry: IWorldEntry) => string | undefined;
  category: IWorldCategory;
  guided: boolean;
  navigation: Pick<WorldNavigation, "getLinkProps">;
  onDeleted: () => void;
  onError: (cause: unknown) => void;
}

// Entries as one list of rows, like a file tree: in a category that nests,
// an entry holding others opens in place to show them. Which branches are
// open is remembered per category on this device.
export function WorldEntryList(props: WorldEntryListProps) {
  const {
    rows,
    tree = {},
    subtitleOf,
    category,
    guided,
    navigation,
    onDeleted,
    onError,
  } = props;
  // The top level keeps a column for open and close buttons only when one
  // of its entries holds others.
  const entries = rows.map((row) => row.entry);
  const gutters = hasWorldEntryBranches(tree, entries, []) ? 1 : 0;
  return (
    <Box
      as="ul"
      listStyle="none"
      margin="0"
      // Rows are inset and rounded, so a lit row stays inside the card.
      padding="1"
      borderWidth="1px"
      borderStyle="solid"
      borderColor="border.default"
      borderRadius="lg"
      bg="bg.surface"
    >
      {rows.map(({ entry, subtitle }) => (
        <WorldEntryListRow
          key={entry.id}
          entry={entry}
          subtitle={subtitle}
          depth={0}
          ancestorIds={[]}
          gutters={gutters}
          tree={tree}
          subtitleOf={subtitleOf}
          category={category}
          guided={guided}
          navigation={navigation}
          onDeleted={onDeleted}
          onError={onError}
        />
      ))}
    </Box>
  );
}
