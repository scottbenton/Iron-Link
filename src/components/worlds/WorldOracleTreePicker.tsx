import { useDeferredValue, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { SearchField } from "ui/components/SearchField";
import { Text } from "ui/components/Text";
import { TreeView, TreeViewItem } from "ui/components/TreeView";
import { Box, Stack } from "ui/primitives";

import { useAnnounceSearchResults } from "hooks/useAnnounceSearchResults";

import type {
  WorldOracleCatalog,
  WorldOracleChoice,
} from "lib/worldOracleCatalog";
import {
  type WorldOracleTreeItem,
  buildWorldOracleTree,
  filterWorldOracleTree,
} from "lib/worldOracleTree";

export interface WorldOracleTreePickerProps {
  catalog: WorldOracleCatalog;
  allPackages: boolean;
  exact: boolean;
  selectedId?: string;
  disabled: boolean;
  onSelect: (choice: WorldOracleChoice) => void;
}

// Collections only open; an oracle is what gets chosen.
function toTreeItems(items: WorldOracleTreeItem[]): TreeViewItem[] {
  return items.map((item) => ({
    id: item.id,
    label: item.label,
    selectable: !!item.choice || !item.children,
    children: item.children ? toTreeItems(item.children) : undefined,
  }));
}

function getBranchIds(items: WorldOracleTreeItem[]) {
  const ids: string[] = [];
  const walk = (item: WorldOracleTreeItem) => {
    if (item.children?.length) {
      ids.push(item.id);
      item.children.forEach(walk);
    }
  };
  items.forEach(walk);
  return ids;
}

// The oracles a tree offers, which is what a search result count counts.
function countOracles(items: WorldOracleTreeItem[]): number {
  return items.reduce(
    (total, item) =>
      total +
      (item.choice || !item.children ? 1 : 0) +
      (item.children ? countOracles(item.children) : 0),
    0,
  );
}

/** A searchable tree of the oracles a world field can roll. */
export function WorldOracleTreePicker(props: WorldOracleTreePickerProps) {
  const { catalog, allPackages, exact, selectedId, disabled, onSelect } = props;
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const query = useDeferredValue(search);
  const [expanded, setExpanded] = useState<string[]>([]);
  const tree = useMemo(
    () => buildWorldOracleTree(catalog, allPackages, exact),
    [catalog, allPackages, exact],
  );
  const items = useMemo(
    () => filterWorldOracleTree(tree, query),
    [tree, query],
  );
  const treeItems = useMemo(() => toTreeItems(items), [items]);
  // While searching, every branch with a match is open.
  const searchExpanded = useMemo(() => getBranchIds(items), [items]);
  const resultCount = useMemo(() => countOracles(items), [items]);
  useAnnounceSearchResults(
    query,
    resultCount === 0
      ? t("datasworn.filter-oracles-no-results", "No oracles found")
      : t("datasworn.filter-oracles-results", "{{count}} oracles found", {
          count: resultCount,
          defaultValue_one: "1 oracle found",
        }),
  );
  return (
    <Stack gap="3">
      <SearchField
        autoFocus
        hideLabel={false}
        label={t("worlds.fields.find-oracle", "Find an oracle")}
        value={search}
        disabled={disabled}
        onValueChange={setSearch}
      />
      <Box
        height="min(320px, 45dvh)"
        overflow="auto"
        borderWidth="1px"
        borderColor="border.default"
        borderRadius="md"
        padding="1"
      >
        {treeItems.length ? (
          <TreeView
            aria-label={t("worlds.fields.oracle-tree", "Available oracles")}
            items={treeItems}
            selectedId={selectedId ?? null}
            expandedIds={query.trim() ? searchExpanded : expanded}
            onExpandedChange={setExpanded}
            disabled={disabled}
            onSelectedChange={(id) => {
              const choice = catalog.choices.find(
                (candidate) => candidate.id === id,
              );
              if (choice && !disabled) onSelect(choice);
            }}
          />
        ) : (
          <Text color="muted" css={{ padding: "2" }}>
            {t(
              "worlds.fields.no-matching-oracles",
              "No matching oracles. Try another search or include all packages.",
            )}
          </Text>
        )}
      </Box>
    </Stack>
  );
}
