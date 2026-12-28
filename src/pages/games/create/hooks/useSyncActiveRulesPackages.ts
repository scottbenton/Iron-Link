import { Datasworn } from "@datasworn-community/core";
import { useEffect, useState } from "react";

import { useRulesPackageRegistry } from "hooks/datasworn/useRulesPackageRegistry";

import { useDataswornTreeStore } from "stores/dataswornTree.store";

import { enforceExpansionDependencies } from "lib/expansionDependencies";

import {
  ExpansionConfig,
  PlaysetConfig,
  RulesetConfig,
} from "repositories/game.repository";

export function useSyncActiveRulesPackages(
  rulesets: RulesetConfig,
  expansions: ExpansionConfig,
  playset: PlaysetConfig,
) {
  const [activeRulesPackages, setActiveRulesPackages] = useState<
    Record<string, Datasworn.RulesPackage>
  >({});

  const setTree = useDataswornTreeStore((store) => store.setActiveRules);
  const setTreeError = useDataswornTreeStore((store) => store.setRulesError);
  const registry = useRulesPackageRegistry();

  useEffect(() => {
    setTreeError(null);
    const packagePromises: Promise<Datasworn.RulesPackage>[] = [];
    const activeExpansions = enforceExpansionDependencies(expansions ?? {});

    Object.entries(rulesets ?? {}).forEach(([id, isActive]) => {
      // A game can name packages this client lacks; those are skipped.
      const ruleset = registry.rulesets[id];
      if (isActive && ruleset) {
        packagePromises.push(ruleset.load());
        Object.entries(activeExpansions[id] ?? {}).forEach(
          ([expansionId, isExpansionActive]) => {
            const expansion = registry.expansions[id]?.[expansionId];
            if (isExpansionActive && expansion) {
              packagePromises.push(expansion.load());
            }
          },
        );
      }
    });

    Promise.all(packagePromises)
      .then((packages) => {
        const activePackages: Record<string, Datasworn.RulesPackage> = {};
        packages.forEach((pkg) => {
          activePackages[pkg._id] = pkg;
        });
        setActiveRulesPackages(activePackages);
        setTreeError(null);
      })
      .catch(() => {
        setTreeError("Failed to load rules packages");
      });
  }, [rulesets, expansions, registry, setTreeError]);

  useEffect(() => {
    setTree(activeRulesPackages, playset);
  }, [activeRulesPackages, setTree, playset]);
}
