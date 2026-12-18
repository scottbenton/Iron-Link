import { Editor } from "@tiptap/react";
import { PropsWithChildren, useLayoutEffect, useRef, useState } from "react";

import { EditingToolbar } from "ui/layout/EditingToolbar";

import { useReportToolbarClearance } from "../toolbarClearance";
import { BackToNotesButton } from "./BackToNotesButton";
import { DoneEditingButton } from "./DoneEditingButton";
import { useIsTextOffScreen } from "./useIsTextOffScreen";
import { useNotesEditing } from "./useNotesEditing";
import { useTextEditingLayout } from "./useTextEditingLayout";

export interface MobileNotesToolbarProps extends PropsWithChildren {
  editor: Editor;
  /** Names the toolbar, such as "Formatting". */
  label: string;
  // For Notes on a page with more on it: the bar stays at the top of the
  // screen wherever the page is scrolled, with the way back to the Notes
  // while they are off screen. Otherwise the bar is part of the note.
  pinned?: boolean;
}

// The phone toolbar for Notes, a note's or a world's or entry's, shown only
// while they are being edited. The page then scrolls as one column above the
// keyboard, with only this bar staying put. Done, at its end, puts the
// keyboard and the bar away and the page's own bars back.
export function MobileNotesToolbar(props: MobileNotesToolbarProps) {
  const { editor, label, pinned = false, children } = props;

  const bar = useRef<HTMLDivElement>(null);
  const { editing, textTop, endEditing } = useNotesEditing(editor, bar);
  useTextEditingLayout(editing, editor, textTop);
  const offScreen = useIsTextOffScreen(editor, pinned && editing);

  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    setHeight(editing ? (bar.current?.offsetHeight ?? 0) : 0);
  }, [editing]);
  useReportToolbarClearance(height);

  return (
    <EditingToolbar
      ref={bar}
      aria-label={label}
      hidden={!editing}
      pinned={pinned}
      // Pressing a button keeps the editor, and the keyboard, focused.
      onMouseDown={(event) => event.preventDefault()}
      replacement={
        offScreen && (
          <BackToNotesButton
            onBack={() => editor.chain().focus().scrollIntoView().run()}
          />
        )
      }
      end={<DoneEditingButton onDone={endEditing} />}
    >
      {children}
    </EditingToolbar>
  );
}
