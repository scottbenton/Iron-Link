import { Datasworn } from "@datasworn-community/core";

/** The challenge ranks the active packages declare, by key. */
export function parseChallengeRankRules(
  trees: Record<string, Datasworn.RulesPackage>,
): Record<string, Datasworn.ChallengeRankRule> {
  let challengeRanks: Record<string, Datasworn.ChallengeRankRule> = {};

  Object.values(trees).forEach((tree) => {
    challengeRanks = {
      ...challengeRanks,
      ...(tree.rules?.challenge_ranks ?? {}),
    };
  });

  return challengeRanks;
}
