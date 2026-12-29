import { Datasworn } from "@datasworn-community/core";

/** The active packages' momentum rule, or null when they don't use one. */
export function parseMomentumRule(
  trees: Record<string, Datasworn.RulesPackage>,
): Datasworn.MomentumRule | null {
  let momentum: Datasworn.MomentumRule | null = null;

  Object.values(trees).forEach((tree) => {
    momentum = tree.rules?.momentum ?? momentum;
  });

  return momentum;
}
