import { Datasworn } from "@datasworn-community/core";

// Works around a mismatch in the classic package's data: Write Your Epilogue
// rolls "bonds_track", while the package's rules, and so characters' saved
// ticks, call it "bonds". Remove this once the package uses one key for both.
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
