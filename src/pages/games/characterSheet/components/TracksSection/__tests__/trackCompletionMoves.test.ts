import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RULESETS, loadRules } from "tests/datasworn/rulesets";

import { useTrackCompletionMoves } from "../useTrackCompletionMoves";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

function completionMoves(packages: (typeof RULESETS)["classic"]) {
  loadRules(packages);
  const { result } = renderHook(() => useTrackCompletionMoves());
  return Object.fromEntries(
    Object.entries(result.current).map(([type, moves]) => [
      type,
      moves.map((move) => move.id),
    ]),
  );
}

describe("useTrackCompletionMoves", () => {
  it("finds the move that finishes each type of track", () => {
    expect(completionMoves(RULESETS.classic)).toEqual({
      vow: ["move:classic/quest/fulfill_your_vow"],
      journey: ["move:classic/adventure/reach_your_destination"],
      combat: ["move:classic/combat/end_the_fight"],
      delve: ["move:delve/delve/locate_your_objective"],
      scene_challenge: ["move:lodestar/scene_challenge/finish_the_scene"],
    });
  });

  it("offers an expansion's version of a move with the same name", () => {
    expect(completionMoves(RULESETS.starforged)).toMatchObject({
      vow: ["move:fe_runners/quest/fulfill_your_vow"],
      combat: ["move:fe_runners/combat/take_decisive_action"],
      route: ["move:fe_runners/exploration/infiltrate_segment"],
    });
  });
});
