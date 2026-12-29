import { Enums } from "types/supabase-generated.type";

import { TrackKind } from "lib/trackTypes.lib";

import { RepositoryError } from "repositories/errors/RepositoryErrors";
import {
  AskTheOracle,
  Difficulty,
  TrackDTO,
  TrackStatus,
  TracksRepository,
} from "repositories/tracks.repository";

export interface IBaseTrack {
  id: string;
  label: string;
  /** A key of the game's `rules.tracks`. */
  type: string;
  /** The parts the track has. Kept even when its type has no rule. */
  kind: TrackKind;
  description?: string;
  value: number;
  status: TrackStatus;
  createdDate: Date;
}

export interface IProgressTrack extends IBaseTrack {
  kind: "progress";
  difficulty: Difficulty;
}

export interface IHybridTrack extends IBaseTrack {
  kind: "hybrid";
  segments: number;
  segmentsFilled: number;
  difficulty: Difficulty;
}

export interface IClock extends IBaseTrack {
  kind: "clock";
  segments: number;
  oracleKey?: AskTheOracle;
}

export type ITrack = IProgressTrack | IClock | IHybridTrack;

const DEFAULT_HYBRID_SEGMENTS = 4;

const storedKinds: Record<TrackKind, Enums<"track_type">> = {
  progress: "progress_track",
  hybrid: "scene_challenge",
  clock: "clock",
};

// A tab open on the previous build reads this instead of the track type.
const storedProgressTypes: Record<string, Enums<"progress_track_type">> = {
  combat: "combat",
  journey: "journey",
  expedition: "journey",
};

export class TracksService {
  public static listenToGameTracks(
    gameId: string,
    onTrackChanges: (
      changedTracks: Record<string, ITrack>,
      deletedTrackIds: string[],
      replaceState: boolean,
    ) => void,
    onError: (error: RepositoryError) => void,
  ): () => void {
    return TracksRepository.listenToGameTracks(
      gameId,
      (changedTracks, deletedTrackIds, replaceState) => {
        const convertedChangedTracks = Object.fromEntries(
          Object.entries(changedTracks).map(([trackId, trackDTO]) => [
            trackId,
            this.convertTrackDTOToTrack(trackDTO),
          ]),
        );

        onTrackChanges(convertedChangedTracks, deletedTrackIds, replaceState);
      },
      onError,
    );
  }

  public static async createProgressTrack(
    gameId: string,
    trackType: string,
    label: string,
    description: string | undefined,
    difficulty: Difficulty,
  ): Promise<string> {
    return TracksRepository.createTrack({
      game_id: gameId,
      type: storedKinds.progress,
      progress_track_type: storedProgressTypes[trackType] ?? "vow",
      track_type: trackType,
      label,
      description,
      track_difficulty: difficulty,
    });
  }
  public static async createClock(
    gameId: string,
    trackType: string,
    label: string,
    description: string | undefined,
    segments: number,
  ) {
    return TracksRepository.createTrack({
      game_id: gameId,
      type: storedKinds.clock,
      track_type: trackType,
      label,
      description,
      total_clock_segments: segments,
      track_difficulty: "troublesome",
    });
  }
  public static async createHybridTrack(
    gameId: string,
    trackType: string,
    label: string,
    description: string | undefined,
    difficulty: Difficulty,
    segments: number,
  ) {
    return TracksRepository.createTrack({
      game_id: gameId,
      type: storedKinds.hybrid,
      track_type: trackType,
      label,
      description,
      track_difficulty: difficulty,
      total_clock_segments: segments,
    });
  }

  public static async updateProgressTrack(
    trackId: string,
    label: string,
    description: string | undefined,
    difficulty: Difficulty,
    resetProgress: boolean,
  ): Promise<void> {
    return TracksRepository.updateTrack(trackId, {
      label,
      description,
      track_difficulty: difficulty,
      completed_ticks: resetProgress ? 0 : undefined,
    });
  }
  public static async updateClock(
    clockId: string,
    label: string,
    description: string | undefined,
    segments: number,
  ) {
    return TracksRepository.updateTrack(clockId, {
      label,
      description,
      total_clock_segments: segments,
    });
  }

  public static async setTrackStatus(
    trackId: string,
    status: TrackStatus,
  ): Promise<void> {
    return TracksRepository.updateTrack(trackId, {
      is_completed: status === TrackStatus.Completed,
    });
  }

  public static async updateTrackValue(
    trackId: string,
    value: number,
  ): Promise<void> {
    return TracksRepository.updateTrack(trackId, { completed_ticks: value });
  }

  public static async updateClockFilledSegments(
    trackId: string,
    filledSegments: number,
  ): Promise<void> {
    return TracksRepository.updateTrack(trackId, {
      completed_clock_segments: filledSegments,
    });
  }

  public static async updateClockSelectedOracle(
    trackId: string,
    oracleKey: AskTheOracle,
  ): Promise<void> {
    return TracksRepository.updateTrack(trackId, {
      clock_oracle_key: oracleKey,
    });
  }

  public static async deleteTrack(trackId: string): Promise<void> {
    return TracksRepository.deleteTrack(trackId);
  }

  private static convertTrackDTOToTrack(trackDTO: TrackDTO): ITrack {
    const base = {
      id: trackDTO.id,
      label: trackDTO.label,
      type:
        trackDTO.track_type ??
        (trackDTO.type === "progress_track"
          ? trackDTO.progress_track_type
          : trackDTO.type),
      description: trackDTO.description ?? undefined,
      status: trackDTO.is_completed
        ? TrackStatus.Completed
        : TrackStatus.Active,
      createdDate: new Date(trackDTO.created_at),
    };

    if (trackDTO.type === "clock") {
      let oracleKey: AskTheOracle | undefined;
      switch (trackDTO.clock_oracle_key) {
        case "almost_certain":
          oracleKey = AskTheOracle.AlmostCertain;
          break;
        case "likely":
          oracleKey = AskTheOracle.Likely;
          break;
        case "fifty_fifty":
          oracleKey = AskTheOracle.FiftyFifty;
          break;
        case "unlikely":
          oracleKey = AskTheOracle.Unlikely;
          break;
        case "small_chance":
          oracleKey = AskTheOracle.SmallChance;
          break;
      }
      return {
        ...base,
        kind: "clock",
        segments: trackDTO.total_clock_segments,
        value: trackDTO.completed_clock_segments,
        oracleKey,
      };
    }

    const difficulty = Object.values(Difficulty).includes(
      trackDTO.track_difficulty as Difficulty,
    )
      ? (trackDTO.track_difficulty as Difficulty)
      : Difficulty.Troublesome;

    if (trackDTO.type === "scene_challenge") {
      return {
        ...base,
        kind: "hybrid",
        segments: trackDTO.total_clock_segments || DEFAULT_HYBRID_SEGMENTS,
        segmentsFilled: trackDTO.completed_clock_segments,
        value: trackDTO.completed_ticks,
        difficulty,
      };
    }
    return {
      ...base,
      kind: "progress",
      value: trackDTO.completed_ticks,
      difficulty,
    };
  }
}
