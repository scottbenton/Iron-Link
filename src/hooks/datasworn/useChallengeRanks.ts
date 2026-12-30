import { useMemo } from "react";

import { useChallengeRankRules } from "stores/dataswornTree.store";

import { getChallengeRanks } from "lib/challengeRanks.lib";

/** The game's challenge ranks, lowest first. */
export function useChallengeRanks() {
  const rules = useChallengeRankRules();
  return useMemo(() => getChallengeRanks(rules), [rules]);
}
