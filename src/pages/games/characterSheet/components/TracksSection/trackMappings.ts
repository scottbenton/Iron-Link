import type { ProgressRank } from "ui/game/ProgressTrack";
import type { OracleOdds, TrackItem, TrackType } from "ui/game/TracksPanel";

import {
  CONNECTION_TRACK_TYPE,
  TrackRules,
  getTrackTypeKey,
  getTrackTypeLabel,
} from "lib/trackTypes.lib";

import {
  AskTheOracle,
  Difficulty,
  TrackStatus,
} from "repositories/tracks.repository";

import { ITrack } from "services/tracks.service";

/**
 * Converts the app's stored tracks to and from the library Tracks panel's
 * items. Pure, so the store's values and the panel's never drift apart.
 */

const oddsByOracle: Record<AskTheOracle, OracleOdds> = {
  [AskTheOracle.AlmostCertain]: "almostCertain",
  [AskTheOracle.Likely]: "likely",
  [AskTheOracle.FiftyFifty]: "fiftyFifty",
  [AskTheOracle.Unlikely]: "unlikely",
  [AskTheOracle.SmallChance]: "smallChance",
};

export const oracleByOdds: Record<OracleOdds, AskTheOracle> = {
  almostCertain: AskTheOracle.AlmostCertain,
  likely: AskTheOracle.Likely,
  fiftyFifty: AskTheOracle.FiftyFifty,
  unlikely: AskTheOracle.Unlikely,
  smallChance: AskTheOracle.SmallChance,
};

/**
 * The odds a clock rolls on. Likely when none was chosen, which is what its
 * picker shows.
 */
export function getClockOracle(oracleKey: AskTheOracle | undefined) {
  return oracleKey ?? AskTheOracle.Likely;
}

// The app's difficulties and the library's ranks share their values.
export function getRank(difficulty: Difficulty): ProgressRank {
  return difficulty as ProgressRank;
}

export function getDifficulty(rank: ProgressRank): Difficulty {
  return rank as Difficulty;
}

/** A type of track as the panel offers and names it. */
export function toTrackType(
  key: string,
  kind: TrackType["kind"],
  rules: TrackRules,
): TrackType {
  const rule = rules[key];
  return {
    key,
    label: getTrackTypeLabel(key, rules),
    kind,
    segmentOptions:
      rule && rule.track_kind !== "progress"
        ? rule.clock.segment_options
        : undefined,
  };
}

/**
 * The types Add Track offers, clocks last. Connections are added in the
 * Connections section, with the NPC they are with.
 */
export function getAddableTrackTypes(rules: TrackRules): TrackType[] {
  return Object.entries(rules)
    .filter(([key]) => key !== CONNECTION_TRACK_TYPE)
    .map(([key, rule]) => toTrackType(key, rule.track_kind, rules))
    .sort((a, b) => Number(a.kind === "clock") - Number(b.kind === "clock"));
}

/** A stored track as a panel item. */
export function toTrackItem(track: ITrack, rules: TrackRules): TrackItem {
  const type = getTrackTypeKey(track.type, rules);
  const base = {
    id: track.id,
    type,
    typeLabel: getTrackTypeLabel(type, rules),
    label: track.label,
    description: track.description,
    completed: track.status === TrackStatus.Completed,
  };

  switch (track.kind) {
    case "clock":
      return {
        ...base,
        kind: track.kind,
        segments: track.segments,
        value: track.value,
        odds: oddsByOracle[getClockOracle(track.oracleKey)],
      };
    case "hybrid":
      return {
        ...base,
        kind: track.kind,
        rank: getRank(track.difficulty),
        ticks: track.value,
        segments: track.segments,
        tension: track.segmentsFilled,
      };
    case "progress":
      return {
        ...base,
        kind: track.kind,
        rank: getRank(track.difficulty),
        ticks: track.value,
      };
  }
}

/** The game's tracks, newest first. */
export function toTrackItems(
  tracks: Record<string, ITrack>,
  rules: TrackRules,
): TrackItem[] {
  return Object.values(tracks)
    .sort((a, b) => b.createdDate.getTime() - a.createdDate.getTime())
    .map((track) => toTrackItem(track, rules));
}
