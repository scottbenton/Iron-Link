import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import type {
  OracleCollectionMap,
  OracleRollableMap,
} from "stores/dataswornTree.store";

import {
  DataswornFeaturedItem,
  FeaturedOracleEntry,
  FormatFeaturedCaption,
  getFeaturedOracleEntries,
  getOracleCollectionNames,
} from "./featuredOracles";

// The featured items as rows and groups, captioned and narrowed by the
// filter's text.
export function useFeaturedOracleEntries(
  items: DataswornFeaturedItem[] | undefined,
  collectionMap: OracleCollectionMap,
  oracleRollableMap: OracleRollableMap,
  search: string,
): FeaturedOracleEntry[] {
  const { t } = useTranslation();
  const hasItems = !!items && items.length > 0;
  const collectionNames = useMemo(
    () => (hasItems ? getOracleCollectionNames(collectionMap) : {}),
    [hasItems, collectionMap],
  );
  return useMemo(() => {
    if (!items) return [];
    const formatCaption: FormatFeaturedCaption = (collection, oracle) =>
      collection && oracle
        ? t("datasworn.tree.featured-caption", "{{collection}}, {{oracle}}", {
            collection,
            oracle,
          })
        : (collection ?? oracle);
    return getFeaturedOracleEntries(
      items,
      oracleRollableMap,
      collectionNames,
      search,
      formatCaption,
    );
  }, [items, oracleRollableMap, collectionNames, search, t]);
}
