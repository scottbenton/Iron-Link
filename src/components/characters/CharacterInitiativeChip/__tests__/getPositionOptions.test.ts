import { describe, expect, it, vi } from "vitest";

import { RULESETS } from "tests/datasworn/rulesets";

import { getPositionOptions } from "../getPositionOptions";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const rule = RULESETS.starforged[0].rules!.position!;

function labels(...args: Parameters<typeof getPositionOptions>) {
  return getPositionOptions(...args).map((option) => option.label);
}

describe("getPositionOptions", () => {
  it("offers the rules' states, best first, then out of combat", () => {
    expect(labels(rule, null, "Out of Combat")).toEqual([
      "In Control",
      "In a Bad Spot",
      "Out of Combat",
    ]);
  });

  it("names a saved state the rules don't declare after its key", () => {
    expect(labels(rule, "pinned_down", "Out of Combat")).toContain(
      "Pinned Down",
    );
  });

  it("always gives a position where the rules have a starting state", () => {
    expect(
      labels({ ...rule, starting_state: "reactive" }, null, "Out of Combat"),
    ).toEqual(["In Control", "In a Bad Spot"]);
  });
});
