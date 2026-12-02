import { useSpecialTrackRules } from "stores/dataswornTree.store";

/** A special track's key names a legacy, as Starforged's do. */
export function isLegacyTrackKey(key: string) {
  return key.endsWith("_legacy");
}

/**
 * What the character's special tracks are: Starforged's legacy tracks
 * (every one a legacy), others such as Ironsworn's bonds, or none at all.
 */
export function useSpecialTrackKind(): "legacy" | "special" | "none" {
  const keys = Object.keys(useSpecialTrackRules());
  if (keys.length === 0) return "none";
  return keys.every(isLegacyTrackKey) ? "legacy" : "special";
}
