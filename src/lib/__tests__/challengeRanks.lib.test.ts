import { describe, expect, it } from "vitest";

import { getChallengeRank, getChallengeRanks } from "../challengeRanks.lib";

const rules = {
  epic: { label: "epic", progress_ticks: 1 },
  troublesome: { label: "troublesome", progress_ticks: 12 },
  very_hard: { label: "very hard", progress_ticks: 3 },
};

describe("challenge ranks", () => {
  it("lists the rules' ranks from the most ticks a mark to the fewest", () => {
    expect(getChallengeRanks(rules)).toEqual([
      { key: "troublesome", label: "Troublesome", ticks: 12 },
      { key: "very_hard", label: "Very Hard", ticks: 3 },
      { key: "epic", label: "Epic", ticks: 1 },
    ]);
  });

  it("names a rank the rules don't declare, and marks a tick at a time", () => {
    expect(getChallengeRank("near_impossible", rules)).toEqual({
      key: "near_impossible",
      label: "Near Impossible",
      ticks: 1,
    });
  });
});
