import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { Progress } from "ui/components/Progress";
import { Text } from "ui/components/Text";
import { EmptyState } from "ui/layout/EmptyState";
import { Box } from "ui/primitives";

import { useAnnounceSearchResults } from "hooks/useAnnounceSearchResults";

import { useWorldIsGuided } from "stores/world.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";
import { useWorldEntryLayout } from "stores/worldEntryLayout.store";

import {
  getWorldEntryPath,
  getWorldEntryTree,
  isTopLevelWorldEntry,
} from "lib/worldEntryParents";

import { IWorldCategory } from "services/worldCategories.service";

import type { WorldNavigation } from "../worldNavigation";
import { WorldEntryCardRow, WorldEntryCards } from "./WorldEntryCards";
import { WorldEntryList } from "./WorldEntryList";
import { getEditorErrorMessage } from "./categoryEditor.utils";
import { useWorldEntryRows } from "./useWorldEntryRows";

export interface WorldCategoryContentsProps {
  category: IWorldCategory;
  search: string;
  navigation: WorldNavigation;
}

// A category opened like a Notes folder: its entries by name, as note cards
// or as a list (see WorldEntryLayoutToggle). With nesting, the cards show only
// the top level, entries holding others being folder cards that open into
// their Places; the list is a tree that opens them in place.
// Entries are listened to by the surrounding manager, which keeps them loaded
// while moving between this list and an entry.
export function WorldCategoryContents(props: WorldCategoryContentsProps) {
  const { category, search, navigation } = props;
  const { t } = useTranslation();
  const guided = useWorldIsGuided();
  const [actionError, setActionError] = useState<string>();
  const loading = useWorldEntriesStore((store) => store.entryState.loading);
  const error = useWorldEntriesStore((store) => !!store.entryState.error);
  const { entries, subtitleOf, rowOf } = useWorldEntryRows(category);
  const nesting = category.supportsHierarchy;
  const layout = useWorldEntryLayout(category);
  const inCategory = Object.values(entries)
    .filter((entry) => entry.categoryId === category.id)
    .sort((a, b) => a.name.localeCompare(b.name));
  const query = search.trim().toLocaleLowerCase();
  // A filter searches every level, giving each match its path; otherwise a
  // category with nesting lists only its top level.
  const rows: WorldEntryCardRow[] = query
    ? inCategory.flatMap((entry) => {
        const subtitle = subtitleOf(entry);
        if (
          !entry.name.toLocaleLowerCase().includes(query) &&
          !subtitle?.toLocaleLowerCase().includes(query)
        )
          return [];
        const path = nesting ? getWorldEntryPath(entries, entry.id) : "";
        return [
          {
            entry,
            folder: false,
            subtitle: [subtitle, path].filter(Boolean).join(" · "),
          },
        ];
      })
    : layout === "list"
      ? []
      : inCategory
          .filter((entry) => !nesting || isTopLevelWorldEntry(entries, entry))
          .map(rowOf);
  // The list without a filter is the category's tree, or one flat list.
  const tree =
    layout === "list" && !query
      ? nesting
        ? getWorldEntryTree(entries, category.id)
        : { roots: inCategory, children: {} }
      : undefined;
  const listRows =
    tree?.roots.map((entry) => ({ entry, subtitle: subtitleOf(entry) })) ??
    rows;
  useAnnounceSearchResults(
    search,
    rows.length === 0
      ? t(
          "worlds.categories.no-search-results",
          "No entries match your search.",
        )
      : t("worlds.categories.search-results", "{{count}} entries found", {
          count: rows.length,
          defaultValue_one: "1 entry found",
        }),
  );
  return (
    <Box
      as="section"
      aria-label={t("worlds.categories.entries", "{{category}} entries", {
        category: category.name,
      })}
    >
      {actionError && (
        <Alert
          tone="danger"
          role="alert"
          onClose={() => setActionError(undefined)}
          css={{ marginBlockEnd: "2" }}
        >
          {actionError}
        </Alert>
      )}
      {error ? (
        <Alert tone="danger">
          {t(
            "worlds.categories.entries-error",
            "Could not load this category. Please reopen it to try again.",
          )}
        </Alert>
      ) : loading ? (
        <Progress
          label={t("worlds.categories.loading-entries", "Loading entries")}
        />
      ) : listRows.length === 0 ? (
        <EmptyState
          title={
            inCategory.length === 0
              ? t("worlds.categories.no-entries-title", "No entries yet")
              : undefined
          }
          message={
            inCategory.length === 0
              ? t(
                  "worlds.categories.no-entries",
                  "No entries in this category yet.",
                )
              : t(
                  "worlds.categories.no-search-results",
                  "No entries match your search.",
                )
          }
          size="sm"
        />
      ) : (
        <>
          {query && nesting && (
            <Text
              variant="bodySm"
              color="muted"
              role="status"
              css={{ marginBlockEnd: "2" }}
            >
              {t(
                "worlds.categories.matches-every-level",
                "{{count}} matches across every level",
                {
                  count: rows.length,
                  defaultValue_one: "1 match across every level",
                },
              )}
            </Text>
          )}
          {layout === "list" ? (
            <WorldEntryList
              rows={listRows}
              tree={tree?.children}
              subtitleOf={subtitleOf}
              category={category}
              guided={guided}
              navigation={navigation}
              onDeleted={() => setActionError(undefined)}
              onError={(cause) => setActionError(getEditorErrorMessage(cause))}
            />
          ) : (
            <WorldEntryCards
              rows={rows}
              category={category}
              guided={guided}
              navigation={navigation}
              onDeleted={() => setActionError(undefined)}
              onError={(cause) => setActionError(getEditorErrorMessage(cause))}
            />
          )}
        </>
      )}
    </Box>
  );
}
