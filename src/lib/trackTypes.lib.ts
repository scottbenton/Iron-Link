import { Datasworn } from "@datasworn-community/core";

import { toTitleCase } from "ui/game/shared";

/** The parts a track has: a progress track, a clock, or both. */
export type TrackKind = Datasworn.TrackRule["track_kind"];

export type TrackRules = Record<string, Datasworn.TrackRule>;

/** Connections are kept with the world's entries, not among a game's tracks. */
export const CONNECTION_TRACK_TYPE = "connection";

/** Track types that rolls were logged with under names of the app's own. */
const loggedTypeKeys: Record<string, string> = {
  fray: "combat",
  bondProgress: "connection",
  sceneChallenge: "scene_challenge",
};

/** What a type is called in the rulesets that don't declare it. */
const equivalentKeys: Record<string, string> = {
  journey: "expedition",
  vow: "elegy",
};

/**
 * The key of `rules.tracks` that a stored track type stands for. A type the
 * rules don't declare, such as one from an expansion that is now off, keeps
 * its own key.
 */
export function getTrackTypeKey(stored: string, rules: TrackRules): string {
  const key = loggedTypeKeys[stored] ?? stored;
  if (rules[key]) return key;
  const equivalent = equivalentKeys[key];
  return equivalent && rules[equivalent] ? equivalent : key;
}

/** A track type's name, "Scene Challenge", with or without a rule for it. */
export function getTrackTypeLabel(stored: string, rules: TrackRules): string {
  const key = getTrackTypeKey(stored, rules);
  return toTitleCase(rules[key]?.label ?? key.replace(/_/g, " "));
}
