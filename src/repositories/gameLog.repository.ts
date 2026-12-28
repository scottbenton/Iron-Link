import { RealtimePostgresChangesPayload } from "@supabase/supabase-js";

import {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "types/supabase-generated.type";

import { supabase } from "lib/supabase.lib";

import { createSubscription } from "./_subscriptionManager";
import {
  ErrorNoun,
  ErrorVerb,
  RepositoryError,
  getRepositoryError,
} from "./errors/RepositoryErrors";
import { RollResult } from "./shared.types";
import { TrackTypes } from "./tracks.repository";

type BaseGameLogDTO = Tables<"game_logs">;
type StatRollGameLogDTO = Omit<BaseGameLogDTO, "log_data"> & {
  type: "stat_roll";
  log_data: StatRollJSONData;
};
type OracleRollGameLogDTO = Omit<BaseGameLogDTO, "log_data"> & {
  type: "oracle_table_roll";
  log_data: OracleRollJSONData;
};
type TrackProgressRollGameLogDTO = Omit<BaseGameLogDTO, "log_data"> & {
  type: "track_progress_roll";
  log_data: TrackProgressRollJSONData;
};
type SpecialTrackRollGameLogDTO = Omit<BaseGameLogDTO, "log_data"> & {
  type: "special_track_progress_roll";
  log_data: SpecialTrackRollJSONData;
};
type ClockProgressionRollGameLogDTO = Omit<BaseGameLogDTO, "log_data"> & {
  type: "clock_progression_roll";
  log_data: ClockProgressionRollJSONData;
};
type MessageGameLogDTO = Omit<BaseGameLogDTO, "log_data"> & {
  type: "message";
  log_data: MessageJSONData;
};

export type GameLogDTO =
  | StatRollGameLogDTO
  | OracleRollGameLogDTO
  | TrackProgressRollGameLogDTO
  | SpecialTrackRollGameLogDTO
  | ClockProgressionRollGameLogDTO
  | MessageGameLogDTO;

type BaseInsertGameLogDTO = TablesInsert<"game_logs">;
type InsertStateGameLogDTO = Omit<BaseInsertGameLogDTO, "log_data"> & {
  type: "stat_roll";
  log_data: StatRollJSONData;
};
type InsertOracleGameLogDTO = Omit<BaseInsertGameLogDTO, "log_data"> & {
  type: "oracle_table_roll";
  log_data: OracleRollJSONData;
};
type InsertTrackProgressGameLogDTO = Omit<BaseInsertGameLogDTO, "log_data"> & {
  type: "track_progress_roll";
  log_data: TrackProgressRollJSONData;
};
type InsertSpecialTrackGameLogDTO = Omit<BaseInsertGameLogDTO, "log_data"> & {
  type: "special_track_progress_roll";
  log_data: SpecialTrackRollJSONData;
};
type InsertClockProgressionGameLogDTO = Omit<
  BaseInsertGameLogDTO,
  "log_data"
> & {
  type: "clock_progression_roll";
  log_data: ClockProgressionRollJSONData;
};
type InsertMessageGameLogDTO = Omit<BaseInsertGameLogDTO, "log_data"> & {
  type: "message";
  log_data: MessageJSONData;
};

type InsertGameLogDTO =
  | InsertStateGameLogDTO
  | InsertOracleGameLogDTO
  | InsertTrackProgressGameLogDTO
  | InsertSpecialTrackGameLogDTO
  | InsertClockProgressionGameLogDTO
  | InsertMessageGameLogDTO;

type BaseUpdateGameLogDTO = TablesUpdate<"game_logs">;
type UpdateStatGameLogDTO = Omit<BaseUpdateGameLogDTO, "log_data"> & {
  log_data?: StatRollJSONData;
};
type UpdateOracleGameLogDTO = Omit<BaseUpdateGameLogDTO, "log_data"> & {
  log_data?: OracleRollJSONData;
};
type UpdateTrackProgressGameLogDTO = Omit<BaseUpdateGameLogDTO, "log_data"> & {
  log_data?: TrackProgressRollJSONData;
};
type UpdateSpecialTrackGameLogDTO = Omit<BaseUpdateGameLogDTO, "log_data"> & {
  log_data?: SpecialTrackRollJSONData;
};
type UpdateClockProgressionGameLogDTO = Omit<
  BaseUpdateGameLogDTO,
  "log_data"
> & {
  log_data?: ClockProgressionRollJSONData;
};
type UpdateGameLogDTO = UpdateStatGameLogDTO &
  UpdateOracleGameLogDTO &
  UpdateTrackProgressGameLogDTO &
  UpdateSpecialTrackGameLogDTO &
  UpdateClockProgressionGameLogDTO;

export interface StatRollJSONData {
  label: string;
  move_id: string | null;
  stat_key: string;
  action: number;
  action_total: number;
  challenge_1: number;
  challenge_2: number;
  modifier: number;
  matched_negative_momentum: boolean;
  adds: number;
  result: RollResult;
  momentum_burned: number | null;
  rerolled?: boolean;
}
export interface OracleRollJSONData {
  roll: number | number[];
  result: string;
  oracle_category_name: string | null;
  oracle_id: string;
  match: boolean;
  label: string;
  was_cursed?: boolean | null;
  cursed_die_roll?: number | null;
  cursed_die_additive_result?: string | null;
}

export interface TrackProgressRollJSONData {
  challenge_1: number;
  challenge_2: number;
  track_progress: number;
  result: RollResult;
  track_type: TrackTypes;
  move_id: string;
  label: string;
}

export interface SpecialTrackRollJSONData {
  challenge_1: number;
  challenge_2: number;
  track_progress: number;
  result: RollResult;
  special_track_key: string;
  move_id: string;
  label: string;
}

export interface ClockProgressionRollJSONData {
  roll: number;
  oracle_title: string;
  result: string;
  oracle_id: string;
  match: boolean;
  label: string;
}

export interface MessageJSONData {
  message: string;
}

/** Which of a game's rows a read takes in: all of them unless narrowed. */
export interface GameLogRows {
  /** Only chat messages. */
  messagesOnly?: boolean;
  /** Only the rows this person wrote. */
  userId?: string;
}

/** Rows a caller shows outside the log, such as roll cards, kept current. */
export interface GameLogRowsShownElsewhere {
  /** Their ids, asked for after each read. */
  ids: () => string[];
  /** The ones a read left out, read again by id. */
  onRows: (rows: Record<string, GameLogDTO>) => void;
}

export class GameLogRepository {
  private static gameLogs = () => supabase.from("game_logs");

  public static getGameLogFromID(logId: string): Promise<GameLogDTO> {
    return new Promise((resolve, reject) => {
      this.gameLogs()
        .select()
        .eq("id", logId)
        .single()
        .then((response) => {
          if (response.error) {
            console.error(response.error);
            reject(
              getRepositoryError(
                response.error,
                ErrorVerb.Read,
                ErrorNoun.GameLog,
                false,
                response.status,
              ),
            );
          } else {
            resolve(response.data as unknown as GameLogDTO);
          }
        });
    });
  }

  /**
   * Reads the newest `nLogs` of the rows asked for, then passes on every
   * change to the game's logs, rows outside `rows` included, so a caller can
   * keep a roll it shows elsewhere current.
   */
  public static listenToGameLogs(
    gameId: string,
    isGuide: boolean,
    nLogs: number,
    rows: GameLogRows,
    onLogs: (
      addedLogs: Record<string, GameLogDTO>,
      updatedLogs: Record<string, GameLogDTO>,
      deletedLogIds: string[],
      replaceState: boolean,
    ) => void,
    onError: (error: RepositoryError) => void,
    shownElsewhere: GameLogRowsShownElsewhere,
  ): () => void {
    // How many events each row has had, so a row read again is handed back
    // only if no event for it arrived while the read was on its way: the
    // event's copy is the newer one.
    const eventCounts = new Map<string, number>();
    const eventsFor = (id: string) => eventCounts.get(id) ?? 0;

    // A change made while the channel was not joined arrives in no event, and
    // the read after each join takes in only `rows`. So the rows shown
    // elsewhere that the read left out are read again.
    const readAgain = (ids: string[], isCurrent: () => boolean) => {
      if (ids.length === 0) return;
      const eventsBefore = new Map(ids.map((id) => [id, eventsFor(id)]));
      let query = this.gameLogs().select().eq("game_id", gameId).in("id", ids);
      if (!isGuide) {
        query = query.eq("guides_only", false);
      }

      query.then((result) => {
        if (!isCurrent()) return;
        if (result.error) {
          // Those rows keep their last copy until an event brings a newer one.
          console.error(result.error);
          return;
        }
        const logs = Object.fromEntries(
          result.data
            .filter((log) => eventsFor(log.id) === eventsBefore.get(log.id))
            .map((log) => [log.id, log as unknown as GameLogDTO]),
        );
        if (Object.keys(logs).length > 0) {
          shownElsewhere.onRows(logs);
        }
      });
    };

    const startInitialLoad = (isCurrent: () => boolean) => {
      let query = this.gameLogs()
        .select()
        .eq("game_id", gameId)
        .order("created_at", { ascending: false })
        .limit(nLogs);

      if (!isGuide) {
        query = query.eq("guides_only", false);
      }
      if (rows.messagesOnly) {
        query = query.eq("type", "message");
      }
      if (rows.userId) {
        query = query.eq("user_id", rows.userId);
      }

      query.then((result) => {
        if (!isCurrent()) return;
        if (result.error) {
          console.error(result.error);
          onError(
            getRepositoryError(
              result.error,
              ErrorVerb.Read,
              ErrorNoun.GameLog,
              true,
              result.status,
            ),
          );
        } else {
          const logs = Object.fromEntries(
            result.data.map((log) => [log.id, log as unknown as GameLogDTO]),
          );
          onLogs(logs, {}, [], true);
          readAgain(
            shownElsewhere.ids().filter((id) => !logs[id]),
            isCurrent,
          );
        }
      });
    };

    const handlePayload = (
      payload: RealtimePostgresChangesPayload<GameLogDTO>,
    ) => {
      if (payload.errors) {
        console.error(payload.errors);
        onError(
          getRepositoryError(
            payload.errors,
            ErrorVerb.Read,
            ErrorNoun.GameLog,
            true,
          ),
        );
        return;
      }
      const changedId =
        payload.eventType === "DELETE" ? payload.old.id : payload.new.id;
      if (changedId) {
        eventCounts.set(changedId, eventsFor(changedId) + 1);
      }
      if (payload.eventType === "INSERT") {
        if (payload.new.guides_only && !isGuide) {
          return;
        }
        onLogs({ [payload.new.id]: payload.new }, {}, [], false);
      } else if (payload.eventType === "UPDATE") {
        if (payload.new.guides_only && !isGuide) {
          return;
        }
        onLogs({}, { [payload.new.id]: payload.new }, [], false);
      } else if (payload.eventType === "DELETE" && payload.old.id) {
        onLogs({}, {}, [payload.old.id], false);
      } else {
        console.error("Unknown event type", payload.eventType);
        onError(
          getRepositoryError(
            "Unknown event type",
            ErrorVerb.Read,
            ErrorNoun.GameLog,
            true,
          ),
        );
      }
    };

    const unsubscribe = createSubscription(
      `game_logs:game_id=eq.${gameId}`,
      "game_logs",
      `game_id=eq.${gameId}`,
      startInitialLoad,
      handlePayload,
    );

    return () => {
      unsubscribe();
    };
  }

  /**
   * Counts the game's rows made after `since` by anyone but `uid`, asking
   * the database for the number alone.
   */
  public static countUnreadGameLogs(
    gameId: string,
    isGuide: boolean,
    uid: string,
    since: Date | null,
  ): Promise<number> {
    return new Promise((resolve, reject) => {
      let query = this.gameLogs()
        .select("id", { count: "exact", head: true })
        .eq("game_id", gameId)
        // A deleted person's rows have no user_id, and count as someone else's.
        .or(`user_id.is.null,user_id.neq.${uid}`);
      if (since) {
        query = query.gt("created_at", since.toISOString());
      }
      if (!isGuide) {
        query = query.eq("guides_only", false);
      }

      query.then((response) => {
        if (response.error) {
          console.error(response.error);
          reject(
            getRepositoryError(
              response.error,
              ErrorVerb.Read,
              ErrorNoun.GameLog,
              false,
              response.status,
            ),
          );
        } else {
          resolve(response.count ?? 0);
        }
      });
    });
  }

  public static async insertGameLog(
    logId: string,
    log: InsertGameLogDTO,
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      this.gameLogs()
        .upsert(log as unknown as BaseGameLogDTO)
        .eq("id", logId)
        .then((response) => {
          if (response.error) {
            console.error(response.error);
            reject(
              getRepositoryError(
                response.error,
                ErrorVerb.Create,
                ErrorNoun.GameLog,
                false,
                response.status,
              ),
            );
          } else {
            resolve(logId);
          }
        });
    });
  }

  public static async updateGameLog(
    logId: string,
    log: UpdateGameLogDTO,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      this.gameLogs()
        .update(log as unknown as BaseGameLogDTO)
        .eq("id", logId)
        .then((response) => {
          if (response.error) {
            console.error(response.error);
            reject(
              getRepositoryError(
                response.error,
                ErrorVerb.Update,
                ErrorNoun.GameLog,
                false,
                response.status,
              ),
            );
          } else {
            resolve();
          }
        });
    });
  }

  public static async deleteGameLog(logId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.gameLogs()
        .delete()
        .eq("id", logId)
        .then((response) => {
          if (response.error) {
            console.error(response.error);
            reject(
              getRepositoryError(
                response.error,
                ErrorVerb.Delete,
                ErrorNoun.GameLog,
                false,
                response.status,
              ),
            );
          } else {
            resolve();
          }
        });
    });
  }
}
