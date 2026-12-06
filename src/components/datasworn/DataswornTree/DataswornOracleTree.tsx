import { useDeferredValue, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { countVisibleItems } from "components/datasworn/_helpers/countVisibleItems";
import {
  CollectionVisibility,
  ItemVisibility,
  VisibilitySettings,
  getCollectionVisibilities,
} from "components/datasworn/_helpers/getCollectionVisibility";

import { SearchField } from "ui/components/SearchField";
import { Text } from "ui/components/Text";
import { Stack } from "ui/primitives";

import { useAnnounceSearchResults } from "hooks/useAnnounceSearchResults";

import { useOracles } from "stores/dataswornTree.store";

import { AskTheOracleButtons } from "./AskTheOracleButtons";
import { DataswornFeaturedOracles } from "./DataswornFeaturedOracles";
import { DataswornOracleCollection } from "./DataswornOracleCollection";
import { DataswornTreeGroup } from "./DataswornTreeGroup";
import {
  DataswornTreeContext,
  DataswornTreeContextValue,
  RenderOracleRow,
} from "./dataswornTreeContext";
import type { DataswornFeaturedItem } from "./featuredOracles";
import { useFeaturedOracleEntries } from "./useFeaturedOracleEntries";
import { DataswornTreeOptions, useFilteredTree } from "./useFilteredTree";

export interface DataswornOracleTreeProps extends DataswornTreeOptions {
  // Things that roll oracles, such as a world's fields, listed first under
  // their own heading, above the rules packages. Each is a row named for it,
  // or a group of versions when it rolls one of several. The filter narrows
  // them; oracles not in the rules are left out.
  featured?: {
    title: string;
    items: DataswornFeaturedItem[];
  };
  // Draws one oracle's row, such as a link to its page with a quick roll.
  renderOracle: RenderOracleRow;
  // Rolls an oracle from the Ask the Oracle buttons, which show only with it.
  rollOracle?: (oracleId: string) => void;
}

// A list of oracles: Ask the Oracle, a filter, then each rules package's
// collections, with their counts, open state and filter matches. The caller
// draws the rows.
export function DataswornOracleTree(props: DataswornOracleTreeProps) {
  const { selectedId, renderOracle, rollOracle, featured } = props;
  const { t } = useTranslation();

  const [searchValue, setSearchValue] = useState("");
  const search = useDeferredValue(searchValue).trim();

  const oracles = useOracles();
  const { oracleRollableMap } = oracles;
  const {
    rootCollections: rootOracleCollections,
    collectionMap: oracleCollectionMap,
    openCollectionIds,
  } = useFilteredTree(
    oracles.rootOracleCollections,
    oracles.oracleCollectionMap,
    props,
  );

  const rootCollectionIds = useMemo(
    () =>
      Object.values(rootOracleCollections).flatMap(
        ({ rootCollectionIds }) => rootCollectionIds,
      ),
    [rootOracleCollections],
  );

  const visibilitySettings = useMemo<VisibilitySettings>(() => {
    const collectionVisibility: Record<string, CollectionVisibility> = {};
    const itemVisibility: Record<string, ItemVisibility> = {};
    getCollectionVisibilities(
      search,
      rootCollectionIds,
      oracleCollectionMap,
      oracleRollableMap,
      collectionVisibility,
      itemVisibility,
    );
    return { collectionVisibility, itemVisibility };
  }, [search, rootCollectionIds, oracleCollectionMap, oracleRollableMap]);

  const resultCount = useMemo(
    () =>
      countVisibleItems(
        rootCollectionIds,
        oracleCollectionMap,
        visibilitySettings,
        !search,
      ),
    [rootCollectionIds, oracleCollectionMap, visibilitySettings, search],
  );
  const noResults = t(
    "datasworn.filter-oracles-no-results",
    "No oracles found",
  );
  useAnnounceSearchResults(
    search,
    resultCount === 0
      ? noResults
      : t("datasworn.filter-oracles-results", "{{count}} oracles found", {
          count: resultCount,
          defaultValue_one: "1 oracle found",
        }),
  );

  const featuredEntries = useFeaturedOracleEntries(
    featured?.items,
    oracles.oracleCollectionMap,
    oracleRollableMap,
    search,
  );

  const contextValue = useMemo<DataswornTreeContextValue>(
    () => ({ selectedId, openCollectionIds, visibilitySettings, search }),
    [selectedId, openCollectionIds, visibilitySettings, search],
  );

  const groups = Object.entries(rootOracleCollections);
  const showGroupTitles = groups.length > 1 || featuredEntries.length > 0;

  return (
    <DataswornTreeContext.Provider value={contextValue}>
      <Stack gap="3">
        {rollOracle && <AskTheOracleButtons rollOracle={rollOracle} />}
        <SearchField
          label={t("datasworn.filter-oracles", "Filter Oracles")}
          placeholder={t("datasworn.filter-oracles", "Filter Oracles")}
          value={searchValue}
          onValueChange={setSearchValue}
        />
        {featured && featuredEntries.length > 0 && (
          <DataswornFeaturedOracles
            title={featured.title}
            entries={featuredEntries}
            renderOracle={renderOracle}
          />
        )}
        {groups.map(([packageId, ruleset]) => (
          <DataswornTreeGroup
            key={packageId}
            title={showGroupTitles ? ruleset.title : undefined}
          >
            {ruleset.rootCollectionIds.map((collectionId) => (
              <DataswornOracleCollection
                key={collectionId}
                collectionId={collectionId}
                collectionMap={oracleCollectionMap}
                renderOracle={renderOracle}
                headingLevel={showGroupTitles ? 4 : 3}
              />
            ))}
          </DataswornTreeGroup>
        ))}
        {search && resultCount === 0 && (
          <Text color="muted" variant="bodySm" css={{ paddingInline: "3" }}>
            {noResults}
          </Text>
        )}
      </Stack>
    </DataswornTreeContext.Provider>
  );
}
