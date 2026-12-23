import type { Editor } from "@tiptap/react";

/**
 * Marks the box around an editor's text. It takes focus only from script
 * (no Tab stop of its own), so focus can rest on the note without the
 * editor itself, and so the keyboard, coming back.
 */
export const EDITOR_TEXT_ATTRIBUTE = "data-editor-text";

/**
 * The box around `editor`'s text. A secret block's editor sits inside its
 * note's, so this finds the note's box for either.
 */
export function getEditorTextBox(editor: Editor): HTMLElement | null {
  if (editor.isDestroyed) return null;
  return editor.view.dom.closest<HTMLElement>(`[${EDITOR_TEXT_ATTRIBUTE}]`);
}

/**
 * Moves focus to the box around `editor`'s text, keeping the scroll where it
 * is. Returns false where there is no such box.
 */
export function focusEditorText(editor: Editor): boolean {
  const box = getEditorTextBox(editor);
  if (!box) return false;
  box.focus({ preventScroll: true });
  return true;
}
