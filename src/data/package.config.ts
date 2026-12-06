import { Datasworn } from "@datasworn-community/core";

import { i18n } from "i18n/config";

interface BaseConfig {
  id: string;
  name: string;
  type: "ruleset" | "expansion";
  isHomebrew: boolean;
  note?: string;
  licenseInfo?: {
    license: string;
    licenseUrl: string;
    url?: string;
    author: string;
  };
}
export interface IRulesetConfig extends BaseConfig {
  type: "ruleset";
  load: () => Promise<Datasworn.Ruleset>;
}
export interface IExpansionConfig extends BaseConfig {
  type: "expansion";
  load: () => Promise<Datasworn.Expansion>;
}

export type IPackageConfig = IRulesetConfig | IExpansionConfig;

export const ironswornRulesetConfig: IRulesetConfig = {
  id: "classic",
  name: "Ironsworn",
  type: "ruleset",
  load: async () => {
    const { classic } = await import("@datasworn-community/ironsworn-classic");
    return { ...classic, title: "Ironsworn" };
  },
  isHomebrew: false,
};

export const ironswornDelveConfig: IExpansionConfig = {
  id: "delve",
  name: "Delve",
  type: "expansion",
  load: async () => {
    const { delve } = await import(
      "@datasworn-community/ironsworn-classic-delve"
    );
    return {
      ...delve,
      title: "Delve",
    };
  },
  isHomebrew: false,
};

export const ironswornLodestarConfig: IExpansionConfig = {
  id: "lodestar",
  name: "Lodestar",
  type: "expansion",
  load: async () => {
    const { lodestar } = await import(
      "@datasworn-community/ironsworn-classic-lodestar"
    );
    return {
      ...lodestar,
      title: "Lodestar",
    };
  },
  isHomebrew: false,
};

export const ironswornGiveawaysConfig: IExpansionConfig = {
  id: "giveaways_classic",
  name: "Giveaway Assets",
  type: "expansion",
  load: async () => {
    const { giveaways_classic } = await import(
      "@datasworn-community/ironsworn-classic-giveaways"
    );
    return { ...giveaways_classic };
  },
  isHomebrew: false,
  note: i18n.t(
    "datasworn.package-notes.ironsworn-giveaways",
    "Some assets reference content from Delve.",
  ),
};

export const starforgedRulesetConfig: IRulesetConfig = {
  id: "starforged",
  name: "Starforged",
  type: "ruleset",
  load: async () => {
    const { starforged } = await import("@datasworn-community/starforged");
    return {
      ...starforged,
      title: "Starforged",
    };
  },
  isHomebrew: false,
};

export const sunderedIslesConfig: IExpansionConfig = {
  id: "sundered_isles",
  name: "Sundered Isles",
  type: "expansion",
  load: async () => {
    const { sundered_isles } = await import(
      "@datasworn-community/sundered-isles"
    );
    return { ...sundered_isles };
  },
  isHomebrew: false,
};

export const starforgedGiveawaysConfig: IExpansionConfig = {
  id: "giveaways_starforged",
  name: "Giveaway Assets",
  type: "expansion",
  load: async () => {
    const { giveaways_starforged } = await import(
      "@datasworn-community/starforged-giveaways"
    );
    return { ...giveaways_starforged };
  },
  isHomebrew: false,
};

export const starsmithConfig: IExpansionConfig = {
  id: "starsmith",
  name: "Starsmith",
  type: "expansion",
  load: async () => {
    const { starsmith } = await import("@datasworn-community/starsmith");
    return { ...starsmith };
  },
  isHomebrew: true,
  licenseInfo: {
    license: " CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    url: "https://playeveryrole.com/starsmith-products/",
    author: "Eric Bright",
  },
};

export const elegyRulesetConfig: IRulesetConfig = {
  id: "elegy",
  name: "Elegy",
  type: "ruleset",
  load: async () => {
    const { elegy } = await import("@datasworn-community/elegy");
    return {
      ...elegy,
    };
  },
  isHomebrew: true,
  licenseInfo: {
    license: " CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/deed.en",
    url: "https://miraclem.itch.io/elegy",
    author: "Moro de Oliveira",
  },
};

export const includedRulesets: Record<string, IRulesetConfig> = {
  [ironswornRulesetConfig.id]: ironswornRulesetConfig,
  [starforgedRulesetConfig.id]: starforgedRulesetConfig,
  [elegyRulesetConfig.id]: elegyRulesetConfig,
};

export const includedExpansions: Record<
  string,
  Record<string, IExpansionConfig>
> = {
  [ironswornRulesetConfig.id]: {
    [ironswornDelveConfig.id]: ironswornDelveConfig,
    [ironswornLodestarConfig.id]: ironswornLodestarConfig,
    [ironswornGiveawaysConfig.id]: ironswornGiveawaysConfig,
  },
  [starforgedRulesetConfig.id]: {
    [sunderedIslesConfig.id]: sunderedIslesConfig,
    [starforgedGiveawaysConfig.id]: starforgedGiveawaysConfig,
    [starsmithConfig.id]: starsmithConfig,
  },
};

export const expansionDependencies: Record<string, Record<string, string[]>> = {
  [ironswornRulesetConfig.id]: {
    [ironswornLodestarConfig.id]: [ironswornDelveConfig.id],
  },
};

export function getExpansionDependencies(
  rulesetId: string,
  expansionId: string,
): string[] {
  return expansionDependencies[rulesetId]?.[expansionId] ?? [];
}

export function getExpansionDependents(
  rulesetId: string,
  expansionId: string,
): string[] {
  return Object.entries(expansionDependencies[rulesetId] ?? {})
    .filter(([, dependencyIds]) => dependencyIds.includes(expansionId))
    .map(([dependentId]) => dependentId);
}

export function enforceExpansionDependencies<
  T extends Record<string, Record<string, boolean>>,
>(expansions: T): T {
  const next: Record<string, Record<string, boolean>> = { ...expansions };

  Object.entries(expansionDependencies).forEach(
    ([rulesetId, dependentRules]) => {
      const rulesetExpansions = next[rulesetId];
      if (!rulesetExpansions) return;

      Object.entries(dependentRules).forEach(([dependentId, dependencyIds]) => {
        const isDependentActive = rulesetExpansions[dependentId] ?? false;
        const areDependenciesActive = dependencyIds.every(
          (dependencyId) => rulesetExpansions[dependencyId] ?? false,
        );

        if (isDependentActive && !areDependenciesActive) {
          next[rulesetId] = {
            ...rulesetExpansions,
            [dependentId]: false,
          };
        }
      });
    },
  );

  return next as T;
}

/**
 * Drops rulesets and expansions this build does not know, such as a package
 * a preview branch added. Games store package ids freely, so every read of a
 * game goes through this before anything looks a config up by id.
 */
export function pickKnownRulesPackages(
  rulesets: Record<string, boolean>,
  expansions: Record<string, Record<string, boolean>>,
): {
  rulesets: Record<string, boolean>;
  expansions: Record<string, Record<string, boolean>>;
} {
  const knownRulesets: Record<string, boolean> = {};
  const knownExpansions: Record<string, Record<string, boolean>> = {};

  Object.entries(rulesets).forEach(([rulesetId, isActive]) => {
    if (!includedRulesets[rulesetId]) return;
    knownRulesets[rulesetId] = isActive;
  });

  Object.entries(expansions).forEach(([rulesetId, rulesetExpansions]) => {
    if (!includedRulesets[rulesetId]) return;
    const known: Record<string, boolean> = {};
    Object.entries(rulesetExpansions ?? {}).forEach(
      ([expansionId, isActive]) => {
        if (includedExpansions[rulesetId]?.[expansionId]) {
          known[expansionId] = isActive;
        }
      },
    );
    knownExpansions[rulesetId] = known;
  });

  return { rulesets: knownRulesets, expansions: knownExpansions };
}

export const allDefaultPackages: Record<string, IPackageConfig> = {
  ...includedRulesets,
  [ironswornDelveConfig.id]: ironswornDelveConfig,
  [ironswornLodestarConfig.id]: ironswornLodestarConfig,
  [ironswornGiveawaysConfig.id]: ironswornGiveawaysConfig,
  [sunderedIslesConfig.id]: sunderedIslesConfig,
  [starforgedGiveawaysConfig.id]: starforgedGiveawaysConfig,
  [starsmithConfig.id]: starsmithConfig,
};

// Deterministic package ordering: rulesets in their declared order, and
// after each ruleset its expansions in their declared order. Used anywhere
// that needs a stable iteration order over all registered packages (e.g.
// deriving the static world-picker table in `lib/worldOptions.ts`).
export function getOrderedPackageConfigs(): IPackageConfig[] {
  const orderedConfigs: IPackageConfig[] = [];
  Object.values(includedRulesets).forEach((rulesetConfig) => {
    orderedConfigs.push(rulesetConfig);
    Object.values(includedExpansions[rulesetConfig.id] ?? {}).forEach(
      (expansionConfig) => {
        orderedConfigs.push(expansionConfig);
      },
    );
  });
  return orderedConfigs;
}
