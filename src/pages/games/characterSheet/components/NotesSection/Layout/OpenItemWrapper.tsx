import { PropsWithChildren } from "react";

import { Box } from "ui/primitives";

import { NOTES_PANE_INSET } from "./notesPaneInset";

// The scrolling area under a tab's toolbar, inset like the toolbar. It spans
// the column, so its scrollbar sits at the column's edge.
export function OpenItemWrapper(props: PropsWithChildren) {
  const { children } = props;
  return (
    <Box
      flex="1 1 auto"
      minHeight="0"
      overflowY="auto"
      paddingInline={NOTES_PANE_INSET}
      paddingBlockStart="2"
    >
      {children}
    </Box>
  );
}
