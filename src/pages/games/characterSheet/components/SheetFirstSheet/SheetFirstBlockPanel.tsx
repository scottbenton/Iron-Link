import { Box } from "ui/primitives";

import { fills } from "pages/games/gamePageLayout/blocks/blockFills";
import type { BlockContext } from "pages/games/gamePageLayout/columns";
import type { SheetFirstBlock } from "pages/games/gamePageLayout/columns/useSheetFirstBlocks";
import { BlockBody } from "pages/games/gamePageLayout/components/BlockBody";

import { SheetFirstTabPanel } from "./SheetFirstTabPanel";

export interface SheetFirstBlockPanelProps {
  block: SheetFirstBlock;
  context: BlockContext;
  /** The block's tab is the open one. */
  open: boolean;
}

/**
 * A block's panel among the Sheet First center tabs. The notes lay
 * themselves out, the reference's blocks fill the panel and scroll in it,
 * and the sheet's blocks sit in the padded panel.
 */
export function SheetFirstBlockPanel(props: SheetFirstBlockPanelProps) {
  const { block, context, open } = props;
  const body = <BlockBody block={block} context={context} open={open} />;

  if (block.id === "notes") {
    return (
      <SheetFirstTabPanel value={block.id} fill>
        {body}
      </SheetFirstTabPanel>
    );
  }
  if (fills(block.id)) {
    return (
      <SheetFirstTabPanel value={block.id} fill>
        {/* Positioned, so visually hidden text inside stays in its scroll. */}
        <Box flex="1 1 auto" minHeight="0" overflowY="auto" position="relative">
          {body}
        </Box>
      </SheetFirstTabPanel>
    );
  }
  return <SheetFirstTabPanel value={block.id}>{body}</SheetFirstTabPanel>;
}
