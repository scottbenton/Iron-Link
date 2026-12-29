import { Datasworn } from "@datasworn-community/core";

/** The active packages' position rule, or null when they don't use one. */
export function parsePositionRule(
  trees: Record<string, Datasworn.RulesPackage>,
): Datasworn.PositionRule | null {
  let position: Datasworn.PositionRule | null = null;

  Object.values(trees).forEach((tree) => {
    position = tree.rules?.position ?? position;
  });

  return position;
}
