import { Editor } from "@tiptap/react";
import {
  PropsWithChildren,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { EditingToolbar } from "ui/layout/EditingToolbar";

import { useEditingSheet } from "../editingSheet/editingSheetContext";
import { useReportToolbarClearance } from "../toolbarClearance";
import { DoneEditingButton } from "./DoneEditingButton";
import { useKeyboardToolbarVisibility } from "./useKeyboardToolbarVisibility";

export interface MobileNotesToolbarProps extends PropsWithChildren {
  editor: Editor;
  /** Names the toolbar, such as "Formatting". */
  label: string;
}

// The phone toolbar for Notes, a note's or a world's or entry's, shown only
// while focus is in the editor, the bar, or a menu the bar opened. While it
// shows, the NotesEditingSheet around it holds the Notes over the visible
// window, or the visible part of their place, with the bar stuck to its top,
// and the editor keeps its caret below the bar. Done, at the bar's end, puts the keyboard, the bar
// and the sheet away.
export function MobileNotesToolbar(props: MobileNotesToolbarProps) {
  const { editor, label, children } = props;

  const bar = useRef<HTMLDivElement>(null);
  const { editing, endEditing } = useKeyboardToolbarVisibility(editor, bar);
  const settled = useEditingSheet(editing);

  const [barHeight, setBarHeight] = useState(0);
  useReportToolbarClearance(editing ? barHeight : 0);
  useLayoutEffect(() => {
    const element = bar.current;
    if (!element || !editing) return;
    setBarHeight(element.getBoundingClientRect().height);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      setBarHeight(element.getBoundingClientRect().height);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [editing]);

  // The sheet moves and resizes as it opens and as the keyboard comes up,
  // and the browser's own scroll to the caret happens before either.
  useEffect(() => {
    if (settled > 0 && editor.isFocused && !editor.isDestroyed) {
      editor.commands.scrollIntoView();
    }
  }, [editor, settled]);

  return (
    <EditingToolbar
      ref={bar}
      aria-label={label}
      hidden={!editing}
      // Pressing a button keeps the editor, and the keyboard, focused.
      onMouseDown={(event) => event.preventDefault()}
      end={<DoneEditingButton onDone={endEditing} />}
    >
      {children}
    </EditingToolbar>
  );
}
