import type { MoveChoice, NoteRolls } from "./noteRolls";
import type { RollEntry } from "./rollCatalog";
import {
  type RollMatch,
  matchesWords,
  normalizeRollText,
  searchRolls,
} from "./searchRolls";

export type SlashOption =
  | { kind: "move"; entry: RollEntry }
  | { kind: "oracle"; entry: RollEntry }
  | { kind: "choice"; move: RollEntry; choice: MoveChoice };

export interface SlashSection {
  kind: SlashOption["kind"];
  options: SlashOption[];
  /** How many more match than are listed. */
  more: number;
}

// Before anything is typed, a few of each kind, so both show at once.
const BROWSE_LIMIT = 4;
const SEARCH_LIMIT = 20;

/**
 * What the menu lists for a query: moves and oracles in sections of their
 * own, with the closest match's section first, or once a move's name is
 * typed out, the ways to roll it.
 */
export function getSlashSections(
  query: string,
  rolls: NoteRolls,
  pickedMoveId?: string,
): SlashSection[] {
  const { moves, oracles } = rolls.getCatalog();
  const choices = getChoiceSections(query, moves, rolls, pickedMoveId);
  if (choices.length > 0) return choices;

  const rollableMoves = searchRolls(moves, query).filter(
    ({ entry }) => rolls.getMoveChoices(entry.id).length > 0,
  );
  const limit = normalizeRollText(query) ? SEARCH_LIMIT : BROWSE_LIMIT;
  const toSection = (kind: "move" | "oracle", matches: RollMatch[]) => ({
    kind,
    options: matches.slice(0, limit).map(({ entry }) => ({ kind, entry })),
    more: Math.max(0, matches.length - limit),
    distance: matches[0]?.distance ?? Infinity,
  });
  return [
    toSection("move", rollableMoves),
    toSection("oracle", searchRolls(oracles, query)),
  ]
    .filter(({ options }) => options.length > 0)
    .sort((a, b) => a.distance - b.distance)
    .map(({ kind, options, more }) => ({ kind, options, more }));
}

// One section for each character. What follows the move's name narrows them
// by the stat's name or the character's.
function getChoiceSections(
  query: string,
  moves: RollEntry[],
  rolls: NoteRolls,
  pickedMoveId: string | undefined,
): SlashSection[] {
  const typed = /[\s_]$/.test(query)
    ? `${normalizeRollText(query)} `
    : normalizeRollText(query);
  const named = moves.filter((entry) =>
    typed.startsWith(`${normalizeRollText(entry.name)} `),
  );
  const move =
    named.find(({ id }) => id === pickedMoveId) ??
    named.sort((a, b) => b.name.length - a.name.length)[0];
  if (!move) return [];

  const filter = typed.slice(normalizeRollText(move.name).length);
  const byCharacter = new Map<string, SlashOption[]>();
  rolls.getMoveChoices(move.id).forEach((choice) => {
    if (!matchesWords([choice.option.label, choice.characterName], filter)) {
      return;
    }
    const options = byCharacter.get(choice.characterId) ?? [];
    options.push({ kind: "choice", move, choice });
    byCharacter.set(choice.characterId, options);
  });
  return [...byCharacter.values()].map((options) => ({
    kind: "choice",
    options,
    more: 0,
  }));
}
