import { Datasworn } from "@datasworn-community/core";

// Rules packages name a few tracks one way in a move's trigger and another in
// the rules: classic's Write Your Epilogue rolls "bonds_track", while the
// rules, and so characters' saved ticks, call it "bonds".
const RULE_KEYS_BY_MOVE_KEY: Record<string, string> = {
  bonds_track: "bonds",
};

// The key the rules give the special track a move rolls, or undefined when
// the rules have no such track.
export function getSpecialTrackRuleKey(
  moveKey: string,
  specialTrackRules: Record<string, Datasworn.SpecialTrackRule>,
): string | undefined {
  return [moveKey, RULE_KEYS_BY_MOVE_KEY[moveKey]].find(
    (key) => key && specialTrackRules[key],
  );
}
