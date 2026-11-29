import { Editor } from "@tiptap/react";
import { RefObject, useCallback, useEffect, useRef, useState } from "react";

import { focusEditorText } from "../editorText";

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

export interface KeyboardToolbarVisibility {
  /** Whether the bar shows. */
  editing: boolean;
  /**
   * Ends editing: focus moves to the box around the note's text and the
   * bar hides, staying hidden until the editor itself has focus again (a
   * menu the bar opened hands focus back to its button as it closes).
   */
  endEditing: () => void;
}

// Moves focus held by the editor, the bar, or a menu the bar opened to the
// box around the note's text, so a hidden bar keeps nothing and a screen
// reader keeps its place, without the keyboard coming back. Focus anywhere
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

// Whether a phone toolbar that shows only while editing shows: while focus is
// in the editor, in the bar, or in a menu the bar opened, and never
// otherwise, so it never covers a page that is only being read. `editor` is
// the one the toolbar acts on, which changes as the caret moves into and out
// of a secret block.
//
// Listens at the document because menus portal out of the bar. Showing is
// immediate, on the focus that calls for it; hiding waits one frame and
// checks again, because focus moving from the editor into the bar arrives as
// a focusout with nothing focused yet, and hiding on that would flicker.
//
// Once editing is ended, only focus in the editor brings the bar back.
export function useKeyboardToolbarVisibility(
  editor: Editor,
  bar: RefObject<HTMLElement | null>,
): KeyboardToolbarVisibility {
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
        if (!editorHasFocus(current, document.activeElement)) {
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
