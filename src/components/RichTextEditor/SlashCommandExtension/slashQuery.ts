import type { ResolvedPos } from "@tiptap/pm/model";
import type { Range } from "@tiptap/react";

/** The slash and what follows it, up to the caret. */
export interface SlashQuery {
  range: Range;
  query: string;
  text: string;
}

/**
 * The slash command being typed at the caret. Its slash opens a line or
 * follows a space, and a word follows it, so "and/or", "a / b" and web
 * addresses are plain text. The query may hold spaces, as names do.
 */
export function findSlashQuery($position: ResolvedPos): SlashQuery | null {
  const { parent, parentOffset } = $position;
  if (
    !parent.isTextblock ||
    parent.type.spec.code ||
    $position.marks().some((mark) => mark.type.spec.code)
  ) {
    return null;
  }
  // One character for each position, so offsets in the text are offsets in
  // the block. A line break starts a new line of it.
  const before = parent.textBetween(0, parentOffset, undefined, (leaf) =>
    leaf.type.name === "hardBreak" ? "\n" : "\ufffc",
  );
  const start = before.lastIndexOf("\n") + 1;
  const line = before.slice(start);
  for (
    let slash = line.lastIndexOf("/");
    slash >= 0;
    slash = slash > 0 ? line.lastIndexOf("/", slash - 1) : -1
  ) {
    const opensWord = slash === 0 || /\s/.test(line[slash - 1]);
    if (!opensWord) continue;
    const query = line.slice(slash + 1);
    if (/^[\s/]/.test(query)) return null;
    const from = $position.start() + start + slash;
    return {
      range: { from, to: $position.pos },
      query,
      text: `/${query}`,
    };
  }
  return null;
}
