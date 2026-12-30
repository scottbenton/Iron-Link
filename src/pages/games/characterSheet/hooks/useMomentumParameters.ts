import { useMemo } from "react";

import { useImpactRules, useMomentumRule } from "stores/dataswornTree.store";
import { useGameCharacter } from "stores/gameCharacters.store";

export interface MomentumParameters {
  /** What the rules call momentum, in lower case: Elegy's is "focus". */
  label: string;
  min: number;
  max: number;
  resetValue: number;
}

/**
 * The character's momentum limits: each marked impact lowers the most it can
 * be and what it resets to. Null where the rules have no momentum.
 */
export function useMomentumParameters(): MomentumParameters | null {
  const impacts = useGameCharacter((character) => character?.debilities ?? {});
  const { impacts: impactRules } = useImpactRules();
  const rule = useMomentumRule();

  return useMemo(() => {
    if (!rule) return null;
    const marked = Object.entries(impacts).filter(
      ([key, isActive]) => isActive && impactRules[key],
    ).length;

    return {
      label: rule.label,
      min: rule.min,
      max: rule.max - marked * rule.impact_max_penalty,
      resetValue: Math.max(
        0,
        rule.default_reset - marked * rule.impact_reset_penalty,
      ),
    };
  }, [impacts, impactRules, rule]);
}
