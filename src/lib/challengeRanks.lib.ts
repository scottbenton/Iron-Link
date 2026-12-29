import { Datasworn } from "@datasworn-community/core";

import { ProgressRank } from "ui/game/ProgressTrack/progress";
import { toTitleCase } from "ui/game/shared";

export type ChallengeRankRules = Record<string, Datasworn.ChallengeRankRule>;

/** What a mark adds at a rank the rules don't declare: the least it can. */
const FALLBACK_TICKS = 1;

/** The rank a stored key names, with its label and the ticks a mark adds. */
export function getChallengeRank(
  key: string,
  rules: ChallengeRankRules,
): ProgressRank {
  const rule = rules[key];
  return {
    key,
    label: toTitleCase(rule?.label ?? key.replace(/_/g, " ")),
    ticks: rule?.progress_ticks ?? FALLBACK_TICKS,
  };
}

/** The rules' ranks from the lowest, whose marks add the most, to the highest. */
export function getChallengeRanks(rules: ChallengeRankRules): ProgressRank[] {
  return Object.keys(rules)
    .map((key) => getChallengeRank(key, rules))
    .sort((a, b) => b.ticks - a.ticks);
}
