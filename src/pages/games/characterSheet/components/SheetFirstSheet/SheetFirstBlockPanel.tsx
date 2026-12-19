import { ErrorBoundary } from "components/ErrorBoundary";

import { Box } from "ui/primitives";

import type { SheetFirstBlock } from "pages/games/gamePageLayout/columns/useSheetFirstBlocks";

import { SheetFirstTabPanel } from "./SheetFirstTabPanel";

export interface SheetFirstBlockPanelProps {
  block: SheetFirstBlock;
  /** The block's tab is the open one. */
  open: boolean;
}

/**
 * The panel of a block Sheet First's layout moved into the center tabs,
 * such as the Game Log. The reference's blocks fill the panel and scroll in
 * it, as they do in the reference.
 */
export function SheetFirstBlockPanel(props: SheetFirstBlockPanelProps) {
  const { block, open } = props;
  const Content = block.content;
  return (
    <SheetFirstTabPanel value={block.id} fill>
      {/* Positioned, so visually hidden text inside stays in its scroll. */}
      <Box flex="1 1 auto" minHeight="0" overflowY="auto" position="relative">
        <ErrorBoundary>
          <Content open={open} />
        </ErrorBoundary>
      </Box>
    </SheetFirstTabPanel>
  );
}
