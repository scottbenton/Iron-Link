import { useSpecialTrackRules } from "stores/dataswornTree.store";

import { rollsOver } from "lib/specialTracks.lib";

/**
 * What the character's special tracks are: legacy tracks (every one starts
 * again once filled, as Starforged's do), others such as Ironsworn's bonds,
 * or none at all.
 */
export function useSpecialTrackKind(): "legacy" | "special" | "none" {
  const rules = Object.values(useSpecialTrackRules());
  if (rules.length === 0) return "none";
  return rules.every(rollsOver) ? "legacy" : "special";
}
