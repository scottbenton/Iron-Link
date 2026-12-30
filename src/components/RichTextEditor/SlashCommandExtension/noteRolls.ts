import type { ActionRollOption } from "components/datasworn/Move/RollOptions/getActionRollOptions";

import type { RollCatalog } from "./rollCatalog";

/** One stat, meter or asset a character can roll a move with. */
export interface MoveChoice {
  characterId: string;
  characterName: string;
  /** On the character's sheet for its next roll, which takes them all. */
  adds: number;
  option: ActionRollOption;
}

export interface NoteRollHandlers {
  /** Players can't read where the roll goes, so they don't get to see it. */
  hidden: boolean;
  /** Called once the Game Log has the roll. One that fails has no card. */
  onSaved: (logId: string) => void;
}

/** What a note can roll from its text, and how. */
export interface NoteRolls {
  getCatalog: () => RollCatalog;
  /** Every way this person can roll the move, one character after another. */
  getMoveChoices: (moveId: string) => MoveChoice[];
  rollMove: (
    moveId: string,
    choice: MoveChoice,
    handlers: NoteRollHandlers,
  ) => void;
  /** Rolls the oracle, or returns false when it can't be rolled. */
  rollOracle: (oracleId: string, handlers: NoteRollHandlers) => boolean;
}
