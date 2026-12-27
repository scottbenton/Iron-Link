import { Datasworn } from "@datasworn-community/core";

import { includedExpansions } from "data/package.config";
import { packageDependencies } from "data/packageDependencies";

// Which expansions need which others, from each Datasworn package's
// `expansion_dependencies`. A required expansion must be on for the one that
// needs it; an optional one only decides the order the two load in.

/** Every expansion this one requires, and everything those require. */
export function getExpansionDependencies(expansionId: string): string[] {
  const found = new Set<string>();
  const visit = (id: string) => {
    packageDependencies[id]?.required?.forEach((requiredId) => {
      if (found.has(requiredId)) return;
      found.add(requiredId);
      visit(requiredId);
    });
  };
  visit(expansionId);
  return [...found];
}

/** Every expansion of the ruleset that requires this one. */
export function getExpansionDependents(
  rulesetId: string,
  expansionId: string,
): string[] {
  return Object.keys(includedExpansions[rulesetId] ?? {}).filter(
    (otherId) =>
      otherId !== expansionId &&
      getExpansionDependencies(otherId).includes(expansionId),
  );
}

/** Turns off each expansion that is missing one it requires. */
export function enforceExpansionDependencies(
  expansions: Record<string, Record<string, boolean>> | null | undefined,
): Record<string, Record<string, boolean>> {
  return Object.fromEntries(
    Object.entries(expansions ?? {}).map(([rulesetId, rulesetExpansions]) => [
      rulesetId,
      Object.fromEntries(
        Object.entries(rulesetExpansions ?? {}).map(
          ([expansionId, isActive]) => [
            expansionId,
            isActive &&
              getExpansionDependencies(expansionId).every(
                (requiredId) => rulesetExpansions[requiredId],
              ),
          ],
        ),
      ),
    ]),
  );
}

/**
 * The packages in the order their content applies: each after its ruleset and
 * after the expansions it requires or has optional content for, so that when
 * two change the same thing the dependent one has the last word. Packages
 * that don't depend on each other keep the order they came in.
 */
export function sortRulesPackages(
  packages: Record<string, Datasworn.RulesPackage>,
): Record<string, Datasworn.RulesPackage> {
  const sorted: Record<string, Datasworn.RulesPackage> = {};
  const visited = new Set<string>();

  const visit = (id: string) => {
    const rulesPackage = packages[id];
    if (!rulesPackage || visited.has(id)) return;
    visited.add(id);
    // A ruleset lists expansions it has content for, but they build on it.
    if (rulesPackage.type === "expansion") {
      const { required = [], optional = [] } =
        rulesPackage.expansion_dependencies ?? {};
      [rulesPackage.ruleset, ...required, ...optional].forEach(visit);
    }
    sorted[id] = rulesPackage;
  };

  Object.keys(packages).forEach(visit);
  return sorted;
}
