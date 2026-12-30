import type { Editor } from "@tiptap/react";

import { LOG_ENTRY_NODE_NAME } from "./logEntryNodeName";

/**
 * Adds a log entry's card at the end of a note, the same card a paste of a
 * copied roll makes, unless the note already holds one for that entry. An
 * empty line stays after the card, so the writer can go on typing below it.
 * The writer's caret stays where it was, so typing on can't replace the card.
 */
export function appendLogEntry(
  editor: Editor,
  logId: string,
): { wasAlreadyInNote?: boolean } {
  const type = LOG_ENTRY_NODE_NAME;
  let alreadyInNote = false;
  editor.state.doc.descendants((node) => {
    if (node.type.name === type && node.attrs.logId === logId) {
      alreadyInNote = true;
    }
    return !alreadyInNote;
  });
  if (alreadyInNote) return { wasAlreadyInNote: true };

  // Above an empty line that already ends the note, or else with one after.
  const { doc } = editor.state;
  const last = doc.lastChild;
  const emptyLine =
    last?.type.name === "paragraph" && last.childCount === 0 ? last : null;
  const card = { type, attrs: { logId } };
  const added = editor.commands.insertContentAt(
    emptyLine ? doc.content.size - emptyLine.nodeSize : doc.content.size,
    emptyLine ? card : [card, { type: "paragraph" }],
    { updateSelection: false },
  );
  if (!added) throw new Error("The log entry's card could not be added");
  return {};
}
