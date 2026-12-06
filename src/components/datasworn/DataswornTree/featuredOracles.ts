import { Datasworn } from "@datasworn-community/core";

import type {
  OracleCollectionMap,
  OracleRollableMap,
} from "stores/dataswornTree.store";

import type { DataswornOracleRowItem } from "./dataswornTreeContext";
import { isSharedTextCollection } from "./sharedTextCollections";

// Something that rolls oracles, such as a world's field, listed first in a
// list of oracles under its own name.
export interface DataswornFeaturedItem {
  key: string;
  label: string;
  // The oracles it can roll. Ones not in the rules are left out.
  oracleIds: string[];
}

// A featured item that rolls one oracle is a row named for it; one that rolls
// any of several is a group listing each version by where it sits.
export type FeaturedOracleEntry =
  | { type: "oracle"; key: string; oracle: DataswornOracleRowItem }
  | {
      type: "group";
      key: string;
      label: string;
      oracles: DataswornOracleRowItem[];
    };

// Joins the parts of a row's caption: the oracle's collection, then its
// name when the row is not already named for it.
export type FormatFeaturedCaption = (
  collection: string | undefined,
  oracle: string | undefined,
) => string | undefined;

// The name of the collection each oracle sits in. A shared-text table lists
// as one row, so an oracle in one takes the name of the collection around it
// ("Desert World" rather than "Settlements").
export function getOracleCollectionNames(
  collectionMap: OracleCollectionMap,
): Record<string, string> {
  const collections = Object.values(collectionMap);
  const parents: Record<string, Datasworn.OracleCollection> = {};
  collections.forEach((collection) => {
    if ("collections" in collection) {
      Object.values(collection.collections).forEach((child) => {
        parents[child._id] = collection;
      });
    }
  });
  const names: Record<string, string> = {};
  collections.forEach((collection) => {
    let holder: Datasworn.OracleCollection | undefined = collection;
    while (holder && isSharedTextCollection(holder)) {
      holder = parents[holder._id];
    }
    if (!holder) return;
    const name = holder.name;
    Object.values(collection.contents ?? {}).forEach((oracle) => {
      names[oracle._id] = name;
    });
  });
  return names;
}

function same(a: string | undefined, b: string | undefined) {
  return !!a && !!b && a.toLowerCase() === b.toLowerCase();
}

// The featured items as rows and groups, narrowed by the filter: an item
// whose name matches shows whole, otherwise only the versions whose name or
// caption does.
export function getFeaturedOracleEntries(
  items: DataswornFeaturedItem[],
  oracleRollableMap: OracleRollableMap,
  collectionNames: Record<string, string>,
  search: string,
  formatCaption: FormatFeaturedCaption,
): FeaturedOracleEntry[] {
  const term = search.toLowerCase();
  const matches = (...texts: (string | undefined)[]) =>
    !term || texts.some((text) => text?.toLowerCase().includes(term));

  return items.flatMap((item): FeaturedOracleEntry[] => {
    const oracles = [
      ...new Map(
        item.oracleIds.flatMap((oracleId) => {
          // Only an oracle in the rules can roll; one the rules leave out is
          // not offered here.
          const oracle = oracleRollableMap[oracleId] as
            | Datasworn.OracleRollable
            | undefined;
          return oracle ? [[oracle._id, oracle] as const] : [];
        }),
      ).values(),
    ];
    const itemMatches = matches(item.label);

    if (oracles.length === 1) {
      const [oracle] = oracles;
      const collection = collectionNames[oracle._id];
      if (!itemMatches && !matches(collection, oracle.name)) return [];
      return [
        {
          type: "oracle",
          key: item.key,
          oracle: {
            id: oracle._id,
            name: item.label,
            canRoll: true,
            description: formatCaption(
              collection,
              same(oracle.name, item.label) ? undefined : oracle.name,
            ),
          },
        },
      ];
    }

    const versions = oracles.flatMap((oracle): DataswornOracleRowItem[] => {
      const name = collectionNames[oracle._id] ?? oracle.name;
      const caption =
        same(oracle.name, name) || same(oracle.name, item.label)
          ? undefined
          : oracle.name;
      if (!itemMatches && !matches(name, caption)) return [];
      return [{ id: oracle._id, name, canRoll: true, description: caption }];
    });
    return versions.length > 0
      ? [
          {
            type: "group",
            key: item.key,
            label: item.label,
            oracles: versions,
          },
        ]
      : [];
  });
}
