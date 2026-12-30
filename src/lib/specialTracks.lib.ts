import { Datasworn } from "@datasworn-community/core";

import {
  MAX_TICKS,
  clampLegacyTicks,
  clampTicks,
  getLegacyProgress,
} from "ui/game/ProgressTrack/progress";

import { SpecialTrack } from "repositories/shared.types";

/**
 * Whether filling the track clears it and starts it again, as Starforged's
 * legacy tracks do.
 */
export function rollsOver(rule: Datasworn.SpecialTrackRule): boolean {
  return !!rule.progress.rollover;
}

/**
 * A stored track's ticks. One that rolls over counts on past 40 once it has
 * filled, which is how the library's legacy tracks count.
 */
export function getSpecialTrackTicks(
  track: SpecialTrack | undefined,
  rule: Datasworn.SpecialTrackRule,
): number {
  const value = track?.value ?? 0;
  if (!rollsOver(rule)) return clampTicks(value);
  return clampLegacyTicks(track?.isLegacy ? value + MAX_TICKS : value);
}

/** Ticks as they are stored, filling and starting again where the rules do. */
export function toSpecialTrack(
  ticks: number,
  rule: Datasworn.SpecialTrackRule,
): SpecialTrack {
  if (!rollsOver(rule)) return { value: clampTicks(ticks) };
  const progress = getLegacyProgress(ticks);
  return { value: progress.ticks, isLegacy: progress.tenBox };
}

/** What each full box earns, which drops once a legacy track has filled. */
export function getExperiencePerBox(
  ticks: number,
  rule: Datasworn.SpecialTrackRule,
): number {
  const { rollover, experience_per_box } = rule.progress;
  return rollover && ticks >= MAX_TICKS
    ? rollover.experience_per_box
    : experience_per_box;
}

/** The ticks a roll against the track uses: a track that has filled is full. */
export function getSpecialTrackRollTicks(
  track: SpecialTrack | undefined,
  rule: Datasworn.SpecialTrackRule,
): number {
  return Math.min(getSpecialTrackTicks(track, rule), MAX_TICKS);
}
