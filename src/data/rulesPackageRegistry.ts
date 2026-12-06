import {
  IExpansionConfig,
  IRulesetConfig,
  includedExpansions,
  includedRulesets,
} from "data/package.config";

/**
 * Every rules package this client can load. Games store package ids freely
 * (a preview branch can add one), so whether an id is known is decided
 * against this, never by looking a config up directly.
 */
export interface RulesPackageRegistry {
  /**
   * False while packages that live outside the bundle (such as homebrew from
   * the database) are still loading, so nothing is called unknown yet.
   */
  loaded: boolean;
  rulesets: Record<string, IRulesetConfig>;
  expansions: Record<string, Record<string, IExpansionConfig>>;
}

export const bundledRulesPackageRegistry: RulesPackageRegistry = {
  loaded: true,
  rulesets: includedRulesets,
  expansions: includedExpansions,
};

export interface UnknownRulesPackages {
  /** Active rulesets the registry does not have. */
  rulesetIds: string[];
  /** Active expansions, of any active ruleset, the registry does not have. */
  expansionIds: string[];
}

const NO_UNKNOWN_PACKAGES: UnknownRulesPackages = {
  rulesetIds: [],
  expansionIds: [],
};

/** The packages a game has turned on that the registry cannot load. */
export function getUnknownRulesPackages(
  rulesets: Record<string, boolean>,
  expansions: Record<string, Record<string, boolean>>,
  registry: RulesPackageRegistry,
): UnknownRulesPackages {
  if (!registry.loaded) return NO_UNKNOWN_PACKAGES;

  const rulesetIds: string[] = [];
  const expansionIds: string[] = [];

  Object.entries(rulesets).forEach(([rulesetId, isRulesetActive]) => {
    if (!isRulesetActive) return;
    if (!registry.rulesets[rulesetId]) rulesetIds.push(rulesetId);
    Object.entries(expansions[rulesetId] ?? {}).forEach(
      ([expansionId, isExpansionActive]) => {
        if (
          isExpansionActive &&
          !registry.expansions[rulesetId]?.[expansionId]
        ) {
          expansionIds.push(expansionId);
        }
      },
    );
  });

  return { rulesetIds, expansionIds };
}
