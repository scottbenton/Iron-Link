import { Editor } from "@tiptap/react";
import { RefObject, useLayoutEffect, useRef } from "react";

import {
  TEXT_EDITING_ATTRIBUTE,
  TEXT_EDITING_HEIGHT_PROPERTY,
} from "ui/layout";

import { letKeyboardResizePage } from "lib/keyboardResizesPage.lib";
import { getVerticalScroller, scrollBackInPlace } from "lib/scrollInPlace.lib";

import { getEditorTextBox } from "../editorText";

// Whether the caret is on screen in what scrolls the text. True where that
// can't be told, so a caret that may be hidden is scrolled to.
function isCaretInView(editor: Editor): boolean {
  const box = getEditorTextBox(editor);
  const scroller = box && getVerticalScroller(box);
  if (!scroller) return true;
  const caret = editor.view.coordsAtPos(editor.state.selection.head);
  const view = scroller.getBoundingClientRect();
  return caret.bottom > view.top && caret.top < view.bottom;
}

// While `editing`, fits the AppShell into what the keyboard leaves of the
// screen, and holds the text where it is as the page's bars join and leave
// the flow. `editor` is the one with the caret.
//
// It acts as the keyboard opens, closes or changes height, never as the page
// scrolls. Safari, opening the keyboard, also pans the whole window to bring
// the caret above it; with the page already fitted there that only pushes the
// bar off the top, so the window goes back and the text scrolls instead.
export function useTextEditingLayout(
  editing: boolean,
  editor: Editor,
  textTop: RefObject<number | null>,
) {
  const editorRef = useRef(editor);
  editorRef.current = editor;

  useLayoutEffect(() => {
    const holdText = () => {
      const box = getEditorTextBox(editorRef.current);
      if (box && textTop.current !== null) {
        scrollBackInPlace(box, textTop.current);
      }
      textTop.current = null;
    };

    if (!editing) {
      holdText();
      return;
    }

    const root = document.documentElement;
    const viewport = window.visualViewport;

    const isZoomed = () => !!viewport && Math.abs(viewport.scale - 1) > 0.01;
    const undoPan = () => {
      // A zoomed page is panned by the reader.
      if (isZoomed()) return;
      if (window.scrollY !== 0 || (viewport && viewport.offsetTop !== 0)) {
        window.scrollTo(0, 0);
      }
    };
    const fit = () => {
      if (!viewport) return;
      root.style.setProperty(
        TEXT_EDITING_HEIGHT_PROPERTY,
        `${viewport.height * viewport.scale}px`,
      );
    };
    const onResize = () => {
      const current = editorRef.current;
      // Someone who has scrolled off to check something stays there.
      const followCaret = current.isFocused && isCaretInView(current);
      fit();
      undoPan();
      if (followCaret) current.commands.scrollIntoView();
    };

    const restoreKeyboard = letKeyboardResizePage();
    root.setAttribute(TEXT_EDITING_ATTRIBUTE, "");
    fit();
    holdText();
    viewport?.addEventListener("resize", onResize);
    viewport?.addEventListener("scroll", undoPan);
    return () => {
      viewport?.removeEventListener("resize", onResize);
      viewport?.removeEventListener("scroll", undoPan);
      restoreKeyboard();
      root.removeAttribute(TEXT_EDITING_ATTRIBUTE);
      root.style.removeProperty(TEXT_EDITING_HEIGHT_PROPERTY);
    };
  }, [editing, textTop]);
}
