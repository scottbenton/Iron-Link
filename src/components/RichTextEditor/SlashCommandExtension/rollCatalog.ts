import type { Datasworn } from "@datasworn-community/core";

import type { RootCollections } from "stores/dataswornTreeHelpers/parseCollectionsIntoMaps";

import { getPackageIdFromDataswornId } from "lib/effectivePlayset";

/** A move or oracle a note can roll, and what tells it from its namesakes. */
export interface RollEntry {
  id: string;
  name: string;
  /** The categories it sits in, outermost first: Planet Oracles, Ice World. */
  path: string[];
}

export interface RollCatalog {
  moves: RollEntry[];
  oracles: RollEntry[];
}

export interface RollCatalogSources {
  tree: Record<string, Datasworn.RulesPackage>;
  rootMoveCategories: RootCollections;
  moveCategoryMap: Record<string, Datasworn.MoveCategory>;
  rootOracleCollections: RootCollections;
  oracleCollectionMap: Record<string, Datasworn.OracleCollection>;
  askTheOracle: Datasworn.OracleCollection;
}

/**
 * The game's moves that roll stats, and its oracles, each with the
 * categories it is listed under. Oracles that belong to a move sit under it:
 * Suffer Moves, Endure Harm. The collections are the merged ones the game's
 * own lists show, so what an expansion replaces is left out.
 */
export function buildRollCatalog(sources: RollCatalogSources): RollCatalog {
  const { tree, askTheOracle } = sources;
  const moves = new Map<string, RollEntry>();
  const oracles = new Map<string, RollEntry>();
  const moveOracles = new Map<string, RollEntry>();

  const addOracles = (
    collection: Datasworn.OracleCollection | undefined,
    parents: string[],
  ) => {
    if (!collection) return;
    const path = [...parents, collection.name];
    Object.values(collection.contents ?? {}).forEach((oracle) => {
      add(oracles, { id: oracle._id, name: oracle.name, path });
    });
    if ("collections" in collection) {
      Object.values(collection.collections ?? {}).forEach((child) =>
        addOracles(child, path),
      );
    }
  };
  const addMoves = (
    category: Datasworn.MoveCategory | undefined,
    parents: string[],
  ) => {
    if (!category) return;
    const path = [...parents, category.name];
    Object.values(category.contents ?? {}).forEach((move) => {
      if (move.roll_type === "action_roll") {
        add(moves, { id: move._id, name: move.name, path });
      }
      // The app has its own Ask the Oracle tables, the same in every ruleset.
      if (move.name === askTheOracle.name) return;
      Object.values(move.oracles ?? {}).forEach((oracle) => {
        add(moveOracles, {
          id: oracle._id,
          name: oracle.name,
          path: [...path, move.name],
        });
      });
    });
    Object.values(category.collections ?? {}).forEach((child) =>
      addMoves(child, path),
    );
  };

  addOracles(askTheOracle, []);
  forEachRoot(sources.rootOracleCollections, (id) =>
    addOracles(sources.oracleCollectionMap[id], []),
  );
  forEachRoot(sources.rootMoveCategories, (id) =>
    addMoves(sources.moveCategoryMap[id], []),
  );

  return {
    moves: nameRulesOfTwins([...moves.values()], tree),
    oracles: nameRulesOfTwins(
      [...oracles.values(), ...moveOracles.values()],
      tree,
    ),
  };
}

function forEachRoot(roots: RootCollections, visit: (id: string) => void) {
  Object.values(roots).forEach(({ rootCollectionIds }) =>
    rootCollectionIds.forEach(visit),
  );
}

// An expansion's collection can be listed on its own and inside the one it
// adds to. The first listing stands.
function add(entries: Map<string, RollEntry>, entry: RollEntry) {
  if (!entries.has(entry.id)) entries.set(entry.id, entry);
}

// Two rules packages can each have an entry of one name in one category, so
// those start their path with the package's title.
function nameRulesOfTwins(
  entries: RollEntry[],
  tree: Record<string, Datasworn.RulesPackage>,
): RollEntry[] {
  const key = (entry: RollEntry) =>
    JSON.stringify([...entry.path, entry.name]).toLocaleLowerCase();
  const counts = new Map<string, number>();
  entries.forEach((entry) =>
    counts.set(key(entry), (counts.get(key(entry)) ?? 0) + 1),
  );
  return entries.map((entry) => {
    if (counts.get(key(entry)) === 1) return entry;
    const packageId = getPackageIdFromDataswornId(entry.id);
    const title = packageId ? tree[packageId]?.title : undefined;
    return title ? { ...entry, path: [title, ...entry.path] } : entry;
  });
}
