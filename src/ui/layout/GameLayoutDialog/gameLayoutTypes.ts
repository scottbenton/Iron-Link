/**
 * How the game page arranges its columns from 600px: the notes in the
 * middle between the sheet and the reference, or the character sheet as the
 * page with its notes as the last tab.
 */
export type GameLayoutChoice = "notesFirst" | "sheetFirst";

/**
 * A column the Game Log can be in, by GameLayout's names for its columns:
 * the start sidebar (the character or the game overview), the main column
 * (the notes) or the end sidebar (the reference, where it is by default).
 */
export type GameLogColumn = "start" | "main" | "end";

/** Where the Game Log is, and a way to move it, for the Game Layout dialog. */
export interface GameLogColumnSetting {
  column: GameLogColumn;
  /** Each column's name, from its heading. */
  columnNames: Record<GameLogColumn, string>;
  onColumnChange: (column: GameLogColumn) => void;
}
