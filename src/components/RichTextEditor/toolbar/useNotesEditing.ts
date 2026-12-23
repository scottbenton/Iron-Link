import { Editor } from "@tiptap/react";
import { RefObject, useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { focusEditorText, getEditorTextBox } from "../editorText";

// A button in the bar whose menu or popup is open. Menus portal out of the
// bar, so focus inside one is found through the button that opened it.
const OPEN_POPUP_TRIGGER_SELECTOR = '[aria-expanded="true"]';

// The bars that lead away from the note: the page's navigation and the open
// notes. Their buttons don't take focus on iOS, so a tap on one would leave
// the editor focused behind whatever it opens.
const LEAVES_NOTE_SELECTOR = 'nav, [role="tab"]';

function hasOpenPopup(bar: HTMLElement): boolean {
  return bar.querySelector(OPEN_POPUP_TRIGGER_SELECTOR) !== null;
}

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
  return hasOpenPopup(bar);
}

export interface NotesEditing {
  /** Whether the note is being edited, and so whether the bar shows. */
  editing: boolean;
  /**
   * Where the text's top was in the window just before `editing` last
   * changed, for a layout that changes with it to hold the text in place.
   */
  textTop: RefObject<number | null>;
  /**
   * Ends editing: focus moves to the box around the note's text, and editing
   * starts again only once the editor itself has focus (a menu the bar
   * opened hands focus back to its button as it closes).
   */
  endEditing: () => void;
}

// Moves focus held by the editor, the bar, or a menu the bar opened to the
// box around the note's text, so a hidden bar keeps nothing and a screen
// reader keeps its place, without the keyboard coming back. Focus anywhere
// else, such as in one of the page's own menus, is left alone.
function parkFocus(editor: Editor, bar: HTMLElement | null) {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return;
  const held =
    bar?.contains(active) ||
    (bar && hasOpenPopup(bar) && active.closest('[role="menu"]') !== null) ||
    (!editor.isDestroyed && editor.view.dom.contains(active));
  if (!held) return;
  if (!focusEditorText(editor)) active.blur();
}

// Whether a phone's note is being edited: while focus is in the editor, in its
// bar, or in a menu the bar opened, and never otherwise. `editor` is
// the one the toolbar acts on, which changes as the caret moves into and out
// of a secret block.
//
// Listens at the document because menus portal out of the bar. Starting is
// immediate, on the focus that calls for it; stopping waits one frame and
// checks again, because focus moving from the editor into the bar arrives as
// a focusout with nothing focused yet, and stopping on that would flicker.
//
// Once editing is ended, only focus in the editor starts it again.
export function useNotesEditing(
  editor: Editor,
  bar: RefObject<HTMLElement | null>,
): NotesEditing {
  const [editing, setEditing] = useState(() => editor.isFocused);
  const editingNow = useRef(editing);
  const textTop = useRef<number | null>(null);
  const ended = useRef(false);

  // Read when checking, so a check started before the caret moved into or
  // out of a secret block asks the editor that has it now.
  const editorRef = useRef(editor);
  editorRef.current = editor;

  const change = useCallback((next: boolean) => {
    if (next === editingNow.current) return;
    editingNow.current = next;
    textTop.current =
      getEditorTextBox(editorRef.current)?.getBoundingClientRect().top ?? null;
    setEditing(next);
  }, []);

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
        change(check());
      });
    }

    function onFocusIn() {
      if (check()) {
        cancel();
        change(true);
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
  }, [bar, change]);

  const endEditing = useCallback(() => {
    ended.current = true;
    change(false);
    parkFocus(editorRef.current, bar.current);
    // Clears the text's selection too, so nothing calls the keyboard back.
    editorRef.current.commands.blur();
  }, [bar, change]);

  useEffect(() => {
    if (!editing) return;
    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      if (!event.target.closest(LEAVES_NOTE_SELECTOR)) return;
      // Before the bar acts on the tap, so the note is back in its own
      // scroller, at its place, when its section is hidden.
      flushSync(endEditing);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [editing, endEditing]);

  useEffect(() => {
    const box = getEditorTextBox(editorRef.current);
    if (!editing || !box) return;
    // The note's section can be hidden without a tap, as by the browser's
    // Back, and not every browser then takes focus from the editor.
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === 0) endEditing();
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [editing, endEditing]);

  return { editing, textTop, endEditing };
}
