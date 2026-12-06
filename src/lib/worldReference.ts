import type { Datasworn } from "@datasworn-community/core";

import type { PlaysetConfig } from "repositories/game.repository";

import type { WorldOracleCatalog } from "./worldOracleCatalog";

export interface WorldReferenceRules {
  tree: Record<string, Datasworn.RulesPackage>;
  playset: PlaysetConfig;
}

// The rules a world's Reference sidebar browses: the packages of the world's
// effective playset, with every oracle no linked game includes excluded, so
// the sidebar offers what the world's fields can roll. Packages the catalog
// loaded only for stored bindings or "all packages" are left out.
export function getWorldReferenceRules(
  catalog: WorldOracleCatalog,
): WorldReferenceRules {
  const { effectivePlayset } = catalog;
  const tree = Object.fromEntries(
    Object.entries(catalog.tree).filter(([packageId]) =>
      effectivePlayset.packageIds.includes(packageId),
    ),
  );
  const oracles: Record<string, boolean> = {};
  catalog.choices.forEach((choice) => {
    if (
      tree[choice.packageId] &&
      !effectivePlayset.isOracleIncluded(choice.packageId, choice.id)
    ) {
      oracles[choice.id] = true;
    }
  });
  return {
    tree,
    playset: Object.keys(oracles).length > 0 ? { excludes: { oracles } } : {},
  };
}
