import type { RollEntry } from "./rollCatalog";

/**
 * Lower case words, for matching what is typed against a name. Underscores
 * and punctuation separate words, so `secure_an_advantage` reads as the
 * move's name does.
 */
function getWords(text: string): string[] {
  return (
    text
      .toLocaleLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f'’]/g, "")
      .match(/[\p{L}\p{N}]+/gu) ?? []
  );
}

export function normalizeRollText(text: string): string {
  return getWords(text).join(" ");
}

export interface RollMatch {
  entry: RollEntry;
  /** How close the match is; lower is closer. */
  distance: number;
}

const startsAny = (words: string[], typed: string) =>
  words.some((word) => word.startsWith(typed));

// Every typed word has to begin a word of the entry's name or its
// categories, so "atmosphere des" and "desert atmosphere" both find the
// Desert World's Atmosphere. Matches in the name itself come first.
function getDistance(entry: RollEntry, query: string): number | null {
  const name = getWords(entry.name);
  const typed = query.split(" ");
  const joined = name.join(" ");
  if (joined === query) return 0;
  if (joined.startsWith(query)) return 1;
  const inName = typed.filter((word) => startsAny(name, word)).length;
  if (inName === typed.length) return 2;
  const path = entry.path.flatMap(getWords);
  if (!typed.every((word) => startsAny(name, word) || startsAny(path, word))) {
    return null;
  }
  return inName > 0 ? 3 : 4;
}

/** The entries a query matches, closest first, otherwise in their order. */
export function searchRolls(entries: RollEntry[], query: string): RollMatch[] {
  const text = normalizeRollText(query);
  if (!text) return entries.map((entry) => ({ entry, distance: 0 }));
  return entries
    .flatMap((entry) => {
      const distance = getDistance(entry, text);
      return distance === null ? [] : [{ entry, distance }];
    })
    .sort((a, b) => a.distance - b.distance);
}

/** Whether every word typed begins one of the words in `texts`. */
export function matchesWords(texts: string[], query: string): boolean {
  const words = texts.flatMap(getWords);
  return getWords(query).every((typed) => startsAny(words, typed));
}
