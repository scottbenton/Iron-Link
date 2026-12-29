import { ProgressRank } from "../../game/ProgressTrack";
import { toTitleCase } from "../../game/shared";
import { starforgedRules } from "./datasworn";

const rank = (key: string): ProgressRank => {
  const rule = starforgedRules.rules.challenge_ranks[key];
  return { key, label: toTitleCase(rule.label), ticks: rule.progress_ticks };
};

/** The rules' challenge ranks, for stories. */
export const sampleRanks = {
  troublesome: rank("troublesome"),
  dangerous: rank("dangerous"),
  formidable: rank("formidable"),
  extreme: rank("extreme"),
  epic: rank("epic"),
};

export const sampleRankList = Object.values(sampleRanks);
