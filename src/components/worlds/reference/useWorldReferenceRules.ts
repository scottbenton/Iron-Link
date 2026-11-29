import { useEffect, useState } from "react";

import { useDataswornTreeStore } from "stores/dataswornTree.store";

import type { WorldOracleCatalog } from "lib/worldOracleCatalog";
import { getWorldReferenceRules } from "lib/worldReference";

// Loads the world's oracles into the shared rules store, which the oracle
// tree, its table dialog and its rolls read. A game sets its own rules again
// when it opens. True once the world's rules are in place.
export function useWorldReferenceRules(catalog: WorldOracleCatalog | null) {
  const setActiveRules = useDataswornTreeStore((store) => store.setActiveRules);
  const [applied, setApplied] = useState<WorldOracleCatalog | null>(null);

  useEffect(() => {
    if (!catalog) return;
    const { tree, playset } = getWorldReferenceRules(catalog);
    setActiveRules(tree, playset);
    setApplied(catalog);
  }, [catalog, setActiveRules]);

  return !!applied;
}
