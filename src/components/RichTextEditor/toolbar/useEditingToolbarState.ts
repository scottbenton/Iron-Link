import { Editor } from "@tiptap/react";
import { RefObject, useCallback, useEffect, useRef, useState } from "react";

import { EDITOR_TEXT_ATTRIBUTE, focusEditorText } from "../editorText";

// A button in the bar whose menu or popup is open. Menus portal out of the
// bar, so focus inside one is found through the button that opened it.
const OPEN_POPUP_TRIGGER_SELECTOR = '[aria-expanded="true"]';

function editorHasFocus(editor: Editor, active: Element | null): boolean {
  if (editor.isDestroyed) return false;
  // Tiptap sets this on the editor's own focus event, which fires before the
  // focusin this is read from.
  if (editor.isFocused) return true;
  // Focus on a control inside the text.
  return active !== null && editor.view.dom.contains(active);
}

// Whether focus is somewhere the bar belongs to right now.
function isEditing(editor: Editor, bar: HTMLElement | null): boolean {
  const active = document.activeElement;
  if (editorHasFocus(editor, active)) return true;
  if (!bar) return false;
  if (active && bar.contains(active)) return true;
  return bar.querySelector(OPEN_POPUP_TRIGGER_SELECTOR) !== null;
}

// Whether focus is in a popup a button in the bar opened: outside the bar,
// the note's text and the page, while one of the bar's buttons is expanded.
function isInOpenedPopup(bar: HTMLElement | null, active: Element | null) {
  if (!bar || !(active instanceof HTMLElement)) return false;
  if (active === document.body || bar.contains(active)) return false;
  if (active.closest(`[${EDITOR_TEXT_ATTRIBUTE}]`)) return false;
  return bar.querySelector(OPEN_POPUP_TRIGGER_SELECTOR) !== null;
}

export interface EditingToolbarState {
  /** Whether the note is being edited, so the bar is pinned. */
  editing: boolean;
  /**
   * Ends editing: focus moves to the box around the note's text and the
   * bar lets go of the top, until the editor, or a menu opened from the bar,
   * has focus again.
   */
  endEditing: () => void;
}

// Moves focus held by the editor, the bar, or a menu the bar opened to the
// box around the note's text, so a screen reader keeps its place without the
// keyboard coming back. Focus anywhere
// else is left alone.
function parkFocus(editor: Editor, bar: HTMLElement | null) {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return;
  const held =
    bar?.contains(active) ||
    active.closest('[role="menu"]') !== null ||
    (!editor.isDestroyed && editor.view.dom.contains(active));
  if (!held) return;
  if (!focusEditorText(editor)) active.blur();
}

// Whether a phone note is being edited, as its toolbar shows it: while focus
// is in the editor, in the bar, or in a menu the bar opened. `editor` is the
// one the toolbar acts on, which changes as the caret moves into and out of a
// secret block.
//
// Listens at the document because menus portal out of the bar. Editing
// starts at once, on the focus that calls for it; ending waits one frame and
// checks again, because focus moving from the editor into the bar arrives as
// a focusout with nothing focused yet, and ending on that would flicker.
//
// Once editing is ended, focus coming back to the bar, as from a menu closing
// onto the button that opened it, is moved to the note's text; focus in the
// editor, or in a menu opened from the bar again, starts editing again.
export function useEditingToolbarState(
  editor: Editor,
  bar: RefObject<HTMLElement | null>,
): EditingToolbarState {
  const [editing, setEditing] = useState(() => editor.isFocused);
  const ended = useRef(false);

  // Read when checking, so a check started before the caret moved into or
  // out of a secret block asks the editor that has it now.
  const editorRef = useRef(editor);
  editorRef.current = editor;

  useEffect(() => {
    let frame = 0;

    function cancel() {
      if (frame === 0) return;
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function check(): boolean {
      const current = editorRef.current;
      if (ended.current) {
        const active = document.activeElement;
        if (
          !editorHasFocus(current, active) &&
          !isInOpenedPopup(bar.current, active)
        ) {
          parkFocus(current, bar.current);
          return false;
        }
        ended.current = false;
      }
      return isEditing(current, bar.current);
    }

    function checkNextFrame() {
      cancel();
      frame = requestAnimationFrame(() => {
        frame = 0;
        setEditing(check());
      });
    }

    function onFocusIn() {
      if (check()) {
        cancel();
        setEditing(true);
        return;
      }
      checkNextFrame();
    }

    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", checkNextFrame);
    return () => {
      cancel();
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", checkNextFrame);
    };
  }, [bar]);

  const endEditing = useCallback(() => {
    ended.current = true;
    setEditing(false);
    parkFocus(editorRef.current, bar.current);
    // Clears the text's selection too, so nothing calls the keyboard back.
    editorRef.current.commands.blur();
  }, [bar]);

  return { editing, endEditing };
}
