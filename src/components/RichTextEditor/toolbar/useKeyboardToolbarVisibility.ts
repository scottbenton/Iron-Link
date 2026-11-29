import { Editor } from "@tiptap/react";
import { RefObject, useCallback, useEffect, useRef, useState } from "react";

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
   * Ends editing: the bar hides and stays hidden until the editor itself
   * has focus again, wherever focus lands meanwhile (a menu the bar opened
   * hands focus back to its button as it closes).
   */
  endEditing: () => void;
}

// Lets go of focus held by the bar, or by a menu it opened, so nothing in a
// hidden bar keeps it.
function releaseFocus(editor: Editor, bar: HTMLElement | null) {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return;
  if (bar?.contains(active) || active.closest('[role="menu"]')) active.blur();
  if (!editor.isDestroyed && editor.view.dom.contains(active)) active.blur();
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
          releaseFocus(current, bar.current);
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
    editorRef.current.commands.blur();
    releaseFocus(editorRef.current, bar.current);
  }, [bar]);

  return { editing, endEditing };
}
