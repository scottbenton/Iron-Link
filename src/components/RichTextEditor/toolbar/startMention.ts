import type { Editor } from "@tiptap/react";

/**
 * Whether a mention can go at the caret: the editor has mentions, and the
 * block there takes inline nodes (a code block doesn't). The Mention
 * extension asks the same before it offers suggestions.
 */
export function canStartMention(editor: Editor): boolean {
  const mention = editor.schema.nodes.mention;
  if (!mention || !editor.isEditable) return false;
  return !!editor.state.selection.$to.parent.type.contentMatch.matchType(
    mention,
  );
}

/**
 * Types the mention trigger at the caret, so the editor opens the same
 * suggestions as typing `@`. A selection is kept and the trigger goes after
 * it. The trigger only counts at the start of a block or after a space, so a
 * space goes first when it follows other text.
 */
export function startMention(editor: Editor): boolean {
  const { to } = editor.state.selection;
  const before = editor.state.doc.resolve(to).nodeBefore;
  const lastCharacter = before?.isText ? (before.text ?? "").slice(-1) : "";
  const text = lastCharacter && lastCharacter !== " " ? " @" : "@";
  return editor
    .chain()
    .focus()
    .setTextSelection(to)
    .command(({ tr }) => {
      tr.insertText(text);
      return true;
    })
    .run();
}
