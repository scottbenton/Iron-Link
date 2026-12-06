import { RulesPackageRegistry } from "data/rulesPackageRegistry";

/**
 * The names of a game's active rulesets, each followed by its active
 * expansions, in the order the game stores them. Packages the registry
 * does not have are left out rather than crashing the list.
 */
export function getGameRulesPackageNames(
  rulesets: Record<string, boolean>,
  expansions: Record<string, Record<string, boolean>>,
  registry: RulesPackageRegistry,
): string[] {
  const names: string[] = [];
  Object.entries(rulesets).forEach(([rulesetId, isRulesetActive]) => {
    const ruleset = registry.rulesets[rulesetId];
    if (!isRulesetActive || !ruleset) return;
    names.push(ruleset.name);
    Object.entries(expansions[rulesetId] ?? {}).forEach(
      ([expansionId, isExpansionActive]) => {
        const expansion = registry.expansions[rulesetId]?.[expansionId];
        if (isExpansionActive && expansion) names.push(expansion.name);
      },
    );
  });
  return names;
}
