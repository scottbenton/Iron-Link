import { Datasworn } from "@datasworn-community/core";

/** The types of track the active packages declare, by key. */
export function parseTrackRules(
  trees: Record<string, Datasworn.RulesPackage>,
): Record<string, Datasworn.TrackRule> {
  let tracks: Record<string, Datasworn.TrackRule> = {};

  Object.values(trees).forEach((tree) => {
    tracks = { ...tracks, ...(tree.rules?.tracks ?? {}) };
  });

  return tracks;
}
