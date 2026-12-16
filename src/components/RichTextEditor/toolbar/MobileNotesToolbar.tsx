import { Editor } from "@tiptap/react";
import { PropsWithChildren, useLayoutEffect, useRef, useState } from "react";

import { EditingToolbar } from "ui/layout/EditingToolbar";

import {
  subscribeVisibleArea,
  useKeyboardOpen,
  useSettledKeyboardOverlap,
} from "hooks/useKeyboardInset";

import { VisibleArea, getPinnedToolbarShift } from "lib/keyboardInset";

import { useReportToolbarClearance } from "../toolbarClearance";
import { DoneEditingButton } from "./DoneEditingButton";
import { useEditingToolbarState } from "./useEditingToolbarState";

export interface MobileNotesToolbarProps extends PropsWithChildren {
  editor: Editor;
  /** Names the toolbar, such as "Formatting". */
  label: string;
}

// The phone toolbar for Notes, a note's or a world's or entry's. Rendered
// above the text, in the box that scrolls it: while the note is only being
// read it scrolls away with the text, and a control pressed there focuses the
// editor and acts in the same tap, which is what lets the keyboard open.
// While the note is being edited (focus in the editor, the bar, or a menu the
// bar opened) the bar pins to the top of that box with Done at its end, which
// puts the keyboard away and lets the bar go.
//
// While pinned it reports its own height and how much of the page the
// keyboard covers to the editor, so the caret stays clear of both, and marks
// whether the keyboard is up, so the bottom nav steps aside only while it is.
export function MobileNotesToolbar(props: MobileNotesToolbarProps) {
  const { editor, label, children } = props;

  const bar = useRef<HTMLDivElement>(null);
  const { editing, endEditing } = useEditingToolbarState(editor, bar);

  const settledOverlap = useSettledKeyboardOverlap();
  const keyboardOpen = useKeyboardOpen();
  const [barHeight, setBarHeight] = useState(0);
  useReportToolbarClearance(
    editing ? barHeight : 0,
    editing ? settledOverlap : 0,
  );

  useLayoutEffect(() => {
    const element = bar.current;
    if (!element) return;
    setBarHeight(element.getBoundingClientRect().height);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      setBarHeight(element.getBoundingClientRect().height);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // While pinned, keeps the bar at the top of the visible area when the
  // browser scrolls the whole page to keep the caret clear of the keyboard,
  // which would otherwise take the top of the note's scroller, and the bar,
  // out of view. Written to the bar itself, outside React, as the visible
  // area moves or anything scrolls; a transform moves it without layout.
  useLayoutEffect(() => {
    const element = bar.current;
    if (!element || !editing) return;

    let shift = 0;
    let area: VisibleArea | null = null;
    let frame = 0;

    function place() {
      if (!element || !area) return;
      // Where the bar would be without the shift.
      const top = element.getBoundingClientRect().top - shift;
      const next = getPinnedToolbarShift(area, top);
      if (next === shift) return;
      shift = next;
      element.style.transform = next > 0 ? `translateY(${next}px)` : "";
    }

    function onScroll() {
      if (frame !== 0) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        place();
      });
    }

    const unsubscribe = subscribeVisibleArea((value) => {
      area = value;
      place();
    });
    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    return () => {
      unsubscribe();
      document.removeEventListener("scroll", onScroll, { capture: true });
      if (frame !== 0) cancelAnimationFrame(frame);
      element.style.transform = "";
    };
  }, [editing]);

  return (
    <EditingToolbar
      ref={bar}
      aria-label={label}
      pinned={editing}
      keyboardOpen={keyboardOpen}
      // Pressing a button keeps the editor, and the keyboard, focused.
      onMouseDown={(event) => event.preventDefault()}
      end={editing && <DoneEditingButton onDone={endEditing} />}
    >
      {children}
    </EditingToolbar>
  );
}
