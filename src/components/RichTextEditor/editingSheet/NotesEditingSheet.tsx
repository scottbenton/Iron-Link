import { PropsWithChildren, useCallback, useMemo, useState } from "react";

import { EditingSheet } from "ui/layout/EditingSheet";

import { EditingSheetContext } from "./editingSheetContext";

export interface NotesEditingSheetProps extends PropsWithChildren {
  /** Whether the content scrolls inside this box while not being edited. */
  scrolls?: boolean;
  /**
   * While being edited, cover only the visible part of this box's place, so
   * the page around it stays in reach, rather than the whole visible window.
   */
  inPlace?: boolean;
}

// Around Notes, a note's or a world's or entry's: while the phone toolbar
// inside shows, the Notes take the whole visible window (or the visible part
// of their place, with `inPlace`), with the toolbar at the top and the text
// scrolling under it, clear of the keyboard. On a larger screen there is no
// phone toolbar, and the box never opens. It fills the rest of the column it
// is in.
export function NotesEditingSheet(props: NotesEditingSheetProps) {
  const { scrolls, inPlace, children } = props;
  const [editing, setEditing] = useState(false);
  const [settled, setSettled] = useState(0);
  const onSettle = useCallback(() => setSettled((count) => count + 1), []);
  const context = useMemo(() => ({ setEditing, settled }), [settled]);

  return (
    <EditingSheetContext.Provider value={context}>
      <EditingSheet
        open={editing}
        scrolls={scrolls}
        inPlace={inPlace}
        onSettle={onSettle}
        css={{ flex: "1 1 auto", minHeight: "0" }}
      >
        {children}
      </EditingSheet>
    </EditingSheetContext.Provider>
  );
}
