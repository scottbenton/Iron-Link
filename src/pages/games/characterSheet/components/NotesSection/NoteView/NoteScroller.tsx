import { PropsWithChildren } from "react";

import { NotesEditingSheet } from "components/RichTextEditor/editingSheet/NotesEditingSheet";

import { Flex } from "ui/primitives";

export interface NoteScrollerProps extends PropsWithChildren {
  // The breadcrumbs and the actions strip scroll away with the text, rather
  // than staying put over it. The editor inside then takes its `fill`
  // layout, so it grows with its text and leaves the scrolling to this box.
  scrollsToolbar: boolean;
}

// The column a note's toolbar and editor sit in. The same boxes either way,
// so switching never remounts the editor; without `scrollsToolbar` they lay
// out as if absent, and the editor's text scrolls under the toolbar. The
// column is a NotesEditingSheet, which on a phone covers the visible part of
// the column while the note is being edited, above the keyboard, leaving the
// note tabs and the bottom nav in reach.
export function NoteScroller(props: NoteScrollerProps) {
  const { scrollsToolbar, children } = props;

  return (
    <Flex direction="column" flex="1 1 auto" minHeight="0">
      <NotesEditingSheet scrolls={scrollsToolbar} inPlace>
        {/* While scrolling, it grows past the box and never shrinks, so
          the editor below the toolbar keeps its whole height. */}
        <Flex
          direction="column"
          flex={scrollsToolbar ? "1 0 auto" : "1 1 auto"}
          minHeight={scrollsToolbar ? undefined : "0"}
        >
          {children}
        </Flex>
      </NotesEditingSheet>
    </Flex>
  );
}
