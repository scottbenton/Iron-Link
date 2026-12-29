import { RepositoryError } from "repositories/errors/RepositoryErrors";
import {
  GameLogDTO,
  GameLogRepository,
  GameLogRows,
} from "repositories/gameLog.repository";
import { GamePlayersRepository } from "repositories/gamePlayers.repository";
import { RollResult, RollType } from "repositories/shared.types";
import { TrackTypes } from "repositories/tracks.repository";

export enum LogType {
  ROLL = "roll",
  MESSAGE = "message",
}

export interface IBaseLog {
  id: string;
  logType: LogType;
  timestamp: Date;
  gameId: string;
  characterId: string | null;
  uid: string | null;
  guidesOnly: boolean;
}

export interface IBaseRoll extends IBaseLog {
  logType: LogType.ROLL;
  type: RollType;
  rollLabel: string;
  timestamp: Date;
  gameId: string;
  characterId: string | null;
  uid: string | null;
  guidesOnly: boolean;
}

export interface IStatRoll extends IBaseRoll {
  type: RollType.Stat;
  moveId?: string;
  action: number;
  actionTotal: number;
  challenge1: number;
  challenge2: number;
  modifier: number;
  matchedNegativeMomentum: boolean;
  adds: number;
  result: RollResult;
  momentumBurned: number | null;
  /** One or more of its dice were rolled again after it was logged. */
  rerolled?: boolean;
  statKey: string;
}

export interface IOracleTableRoll extends IBaseRoll {
  type: RollType.OracleTable;
  roll: number | number[];
  result: string;
  oracleCategoryName?: string;
  oracleId: string;
  match: boolean;
  cursedDieRoll: number | null;
  cursedDieAdditiveResult: string | null;
  wasCursed: boolean | null;
}

export interface ITrackProgressRoll extends IBaseRoll {
  type: RollType.TrackProgress;
  challenge1: number;
  challenge2: number;
  trackProgress: number;
  result: RollResult;
  trackType: TrackTypes;
  moveId: string;
}

export interface ISpecialTrackProgressRoll extends IBaseRoll {
  type: RollType.SpecialTrackProgress;
  challenge1: number;
  challenge2: number;
  trackProgress: number;
  result: RollResult;
  specialTrackKey: string;
  moveId: string;
}

export interface IClockProgressionRoll extends IBaseRoll {
  type: RollType.ClockProgression;
  roll: number;
  oracleTitle: string;
  result: string;
  oracleId: string;
  match: boolean;
}

export interface IMessage extends IBaseLog {
  logType: LogType.MESSAGE;
  contents: string;
}

export type IGameLog =
  | IStatRoll
  | IOracleTableRoll
  | ITrackProgressRoll
  | ISpecialTrackProgressRoll
  | IClockProgressionRoll
  | IMessage;

export type IGameLogRoll =
  | IStatRoll
  | IOracleTableRoll
  | ITrackProgressRoll
  | ISpecialTrackProgressRoll
  | IClockProgressionRoll;

/** Which entries the Game Log shows: all, chat messages, or your own. */
export type GameLogFilter = "all" | "chat" | "mine";

/**
 * Whether the filter shows a log: the same test its read makes, for changes
 * that arrive afterwards.
 */
export function isInGameLogFilter(
  log: IGameLog,
  filter: GameLogFilter,
  uid: string | undefined,
): boolean {
  if (filter === "chat") return log.logType === LogType.MESSAGE;
  if (filter === "mine") return log.uid === uid;
  return true;
}

export class GameLogService {
  public static getGameLogFromID(logId: string): Promise<IGameLog> {
    return GameLogRepository.getGameLogFromID(logId).then((dto) =>
      this.convertGameLogDTOToGameLog(dto),
    );
  }

  /**
   * Reads the newest `nLogs` entries the filter shows, then passes on every
   * change to the game's logs, whether the filter shows it or not. The
   * entries `shownElsewhere` names are read again after each read that left
   * them out, and handed to its `onLogs`.
   */
  public static listenToGameLogs(
    gameId: string,
    isGuide: boolean,
    nLogs: number,
    filter: GameLogFilter,
    uid: string | undefined,
    onLogs: (
      newLogs: Record<string, IGameLog>,
      changedLogs: Record<string, IGameLog>,
      deletedLogIds: string[],
      replaceState: boolean,
    ) => void,
    onError: (error: RepositoryError) => void,
    shownElsewhere: {
      ids: () => string[];
      onLogs: (logs: Record<string, IGameLog>) => void;
    },
  ): () => void {
    const rows: GameLogRows =
      filter === "chat"
        ? { messagesOnly: true }
        : filter === "mine"
          ? { userId: uid }
          : {};
    return GameLogRepository.listenToGameLogs(
      gameId,
      isGuide,
      nLogs,
      rows,
      (newLogs, changedLogs, deletedLogIds, replaceState) => {
        onLogs(
          this.convertGameLogDTOMapToGameLogMap(newLogs),
          this.convertGameLogDTOMapToGameLogMap(changedLogs),
          deletedLogIds,
          replaceState,
        );
      },
      onError,
      {
        ids: shownElsewhere.ids,
        onRows: (rows) =>
          shownElsewhere.onLogs(this.convertGameLogDTOMapToGameLogMap(rows)),
      },
    );
  }

  public static async setGameLog(
    logId: string,
    log: IGameLog,
  ): Promise<string> {
    return GameLogRepository.insertGameLog(
      logId,
      this.convertGameLogToGameLogDTO(log),
    );
  }

  public static async deleteGameLog(logId: string): Promise<void> {
    return GameLogRepository.deleteGameLog(logId);
  }

  /** How many entries others have made since `since`, all filters alike. */
  public static countUnreadGameLogs(
    gameId: string,
    isGuide: boolean,
    uid: string,
    since: Date | null,
  ): Promise<number> {
    return GameLogRepository.countUnreadGameLogs(gameId, isGuide, uid, since);
  }

  public static async updateLastSeenLogDate(
    gameId: string,
    userId: string,
  ): Promise<void> {
    return GamePlayersRepository.updateLastSeenLogDate(
      gameId,
      userId,
      new Date(),
    );
  }

  private static convertGameLogDTOMapToGameLogMap(
    dtoMap: Record<string, GameLogDTO>,
  ): Record<string, IGameLog> {
    return Object.fromEntries(
      Object.entries(dtoMap).map(([id, dto]) => [
        id,
        this.convertGameLogDTOToGameLog(dto),
      ]),
    );
  }

  private static convertGameLogDTOToGameLog(dto: GameLogDTO): IGameLog {
    switch (dto.type) {
      case "stat_roll":
        return {
          logType: LogType.ROLL,
          type: RollType.Stat,
          id: dto.id,
          gameId: dto.game_id,
          moveId: dto.log_data.move_id ?? undefined,
          action: dto.log_data.action,
          actionTotal: dto.log_data.action_total,
          challenge1: dto.log_data.challenge_1,
          challenge2: dto.log_data.challenge_2,
          modifier: dto.log_data.modifier,
          matchedNegativeMomentum: dto.log_data.matched_negative_momentum,
          adds: dto.log_data.adds,
          result: dto.log_data.result,
          momentumBurned: dto.log_data.momentum_burned,
          rerolled: dto.log_data.rerolled,
          rollLabel: dto.log_data.label,
          timestamp: new Date(dto.created_at),
          characterId: dto.character_id,
          uid: dto.user_id,
          guidesOnly: dto.guides_only ?? false,
          statKey: dto.log_data.stat_key,
        } satisfies IStatRoll;
      case "oracle_table_roll":
        return {
          logType: LogType.ROLL,
          type: RollType.OracleTable,
          id: dto.id,
          gameId: dto.game_id,
          roll: dto.log_data.roll,
          result: dto.log_data.result,
          oracleCategoryName: dto.log_data.oracle_category_name ?? undefined,
          oracleId: dto.log_data.oracle_id,
          match: dto.log_data.match,
          rollLabel: dto.log_data.label,
          timestamp: new Date(dto.created_at),
          characterId: dto.character_id,
          uid: dto.user_id,
          guidesOnly: dto.guides_only ?? false,
          cursedDieAdditiveResult:
            dto.log_data.cursed_die_additive_result ?? null,
          cursedDieRoll: dto.log_data.cursed_die_roll ?? null,
          wasCursed: dto.log_data.was_cursed ?? null,
        } satisfies IOracleTableRoll;
      case "track_progress_roll":
        return {
          logType: LogType.ROLL,
          type: RollType.TrackProgress,
          id: dto.id,
          gameId: dto.game_id,
          challenge1: dto.log_data.challenge_1,
          challenge2: dto.log_data.challenge_2,
          trackProgress: dto.log_data.track_progress,
          result: dto.log_data.result,
          trackType: dto.log_data.track_type,
          moveId: dto.log_data.move_id,
          rollLabel: dto.log_data.label,
          timestamp: new Date(dto.created_at),
          characterId: dto.character_id,
          uid: dto.user_id,
          guidesOnly: dto.guides_only ?? false,
        } satisfies ITrackProgressRoll;
      case "special_track_progress_roll":
        return {
          logType: LogType.ROLL,
          type: RollType.SpecialTrackProgress,
          id: dto.id,
          gameId: dto.game_id,
          challenge1: dto.log_data.challenge_1,
          challenge2: dto.log_data.challenge_2,
          trackProgress: dto.log_data.track_progress,
          result: dto.log_data.result,
          specialTrackKey: dto.log_data.special_track_key,
          moveId: dto.log_data.move_id,
          rollLabel: dto.log_data.label,
          timestamp: new Date(dto.created_at),
          characterId: dto.character_id,
          uid: dto.user_id,
          guidesOnly: dto.guides_only ?? false,
        } satisfies ISpecialTrackProgressRoll;
      case "clock_progression_roll":
        return {
          logType: LogType.ROLL,
          type: RollType.ClockProgression,
          id: dto.id,
          gameId: dto.game_id,
          roll: dto.log_data.roll,
          oracleTitle: dto.log_data.oracle_title,
          result: dto.log_data.result,
          oracleId: dto.log_data.oracle_id,
          match: dto.log_data.match,
          rollLabel: dto.log_data.label,
          timestamp: new Date(dto.created_at),
          characterId: dto.character_id,
          uid: dto.user_id,
          guidesOnly: dto.guides_only ?? false,
        } satisfies IClockProgressionRoll;
      case "message":
        return {
          logType: LogType.MESSAGE,
          id: dto.id,
          gameId: dto.game_id,
          contents: dto.log_data.message,
          timestamp: new Date(dto.created_at),
          characterId: dto.character_id,
          uid: dto.user_id,
          guidesOnly: dto.guides_only ?? false,
        } satisfies IMessage;
    }
  }

  private static convertGameLogToGameLogDTO(log: IGameLog): GameLogDTO {
    if (log.logType === LogType.MESSAGE) {
      return {
        id: log.id,
        game_id: log.gameId,
        type: "message",
        log_data: {
          message: log.contents,
        },
        created_at: log.timestamp.toISOString(),
        character_id: log.characterId,
        user_id: log.uid,
        guides_only: log.guidesOnly,
      };
    } else {
      switch (log.type) {
        case RollType.Stat:
          return {
            id: log.id,
            game_id: log.gameId,
            type: "stat_roll",
            log_data: {
              move_id: log.moveId ?? null,
              action: log.action,
              action_total: log.actionTotal,
              challenge_1: log.challenge1,
              challenge_2: log.challenge2,
              modifier: log.modifier,
              matched_negative_momentum: log.matchedNegativeMomentum,
              adds: log.adds,
              result: log.result,
              momentum_burned: log.momentumBurned,
              rerolled: log.rerolled,
              label: log.rollLabel,
              stat_key: log.statKey,
            },
            created_at: log.timestamp.toISOString(),
            character_id: log.characterId,
            user_id: log.uid,
            guides_only: log.guidesOnly,
          };
        case RollType.OracleTable:
          return {
            id: log.id,
            game_id: log.gameId,
            type: "oracle_table_roll",
            log_data: {
              roll: log.roll,
              result: log.result,
              oracle_category_name: log.oracleCategoryName ?? null,
              oracle_id: log.oracleId,
              match: log.match,
              label: log.rollLabel,
              cursed_die_additive_result: log.cursedDieAdditiveResult,
              cursed_die_roll: log.cursedDieRoll,
              was_cursed: log.wasCursed,
            },
            created_at: log.timestamp.toISOString(),
            character_id: log.characterId,
            user_id: log.uid,
            guides_only: log.guidesOnly,
          };
        case RollType.TrackProgress:
          return {
            id: log.id,
            game_id: log.gameId,
            type: "track_progress_roll",
            log_data: {
              challenge_1: log.challenge1,
              challenge_2: log.challenge2,
              track_progress: log.trackProgress,
              result: log.result,
              track_type: log.trackType,
              move_id: log.moveId,
              label: log.rollLabel,
            },
            created_at: log.timestamp.toISOString(),
            character_id: log.characterId,
            user_id: log.uid,
            guides_only: log.guidesOnly,
          };
        case RollType.SpecialTrackProgress:
          return {
            id: log.id,
            game_id: log.gameId,
            type: "special_track_progress_roll",
            log_data: {
              challenge_1: log.challenge1,
              challenge_2: log.challenge2,
              track_progress: log.trackProgress,
              result: log.result,
              special_track_key: log.specialTrackKey,
              move_id: log.moveId,
              label: log.rollLabel,
            },
            created_at: log.timestamp.toISOString(),
            character_id: log.characterId,
            user_id: log.uid,
            guides_only: log.guidesOnly,
          };
        case RollType.ClockProgression:
          return {
            id: log.id,
            game_id: log.gameId,
            type: "clock_progression_roll",
            log_data: {
              roll: log.roll,
              oracle_title: log.oracleTitle,
              result: log.result,
              oracle_id: log.oracleId,
              match: log.match,
              label: log.rollLabel,
            },
            created_at: log.timestamp.toISOString(),
            character_id: log.characterId,
            user_id: log.uid,
            guides_only: log.guidesOnly,
          };
      }
    }
  }
}
