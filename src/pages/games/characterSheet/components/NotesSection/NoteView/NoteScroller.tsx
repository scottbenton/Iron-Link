import { PropsWithChildren } from "react";

import { Flex } from "ui/primitives";

export interface NoteScrollerProps extends PropsWithChildren {
  // The breadcrumbs and the actions strip scroll away with the text, which
  // scrolls with the page around it. The editor inside then takes its `fill`
  // layout, so it grows with its text.
  scrollsToolbar: boolean;
}

// The column a note's toolbar and editor sit in. The same boxes either way,
// so switching never remounts the editor; without `scrollsToolbar` the
// column keeps to the space it has, and the editor's text scrolls under the
// toolbar.
export function NoteScroller(props: NoteScrollerProps) {
  const { scrollsToolbar, children } = props;

  return (
    <Flex direction="column" flex="1 1 auto" minHeight="0">
      {/* While scrolling with the page, it grows past the column and never
          shrinks, so the editor below the toolbar keeps its whole height. */}
      <Flex
        direction="column"
        flex={scrollsToolbar ? "1 0 auto" : "1 1 auto"}
        minHeight={scrollsToolbar ? undefined : "0"}
      >
        {children}
      </Flex>
    </Flex>
  );
}
