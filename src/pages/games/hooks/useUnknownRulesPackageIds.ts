import { useMemo } from "react";

import { useGameStore } from "stores/game.store";

import { getActiveUnknownPackageIds } from "data/package.config";

/** Ids of the packages the open game has turned on that this build lacks. */
export function useUnknownRulesPackageIds(): string[] {
  const rulesets = useGameStore((store) => store.game?.rulesets);
  const unknown = useGameStore((store) => store.game?.unknownRulesPackages);

  return useMemo(
    () => getActiveUnknownPackageIds(rulesets ?? {}, unknown),
    [rulesets, unknown],
  );
}
