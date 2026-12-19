import { useBlockLayoutStore } from "stores/blockLayout.store";

import { SheetFirstBlockId } from "../blocks/sheetFirstLayout";
import { BlockContext } from "./columnSections";
import { useSheetFirstBlocks } from "./useSheetFirstBlocks";

/**
 * Sheet First's open reference tab. It is the block open in Notes First's
 * end slot, so switching layouts keeps the same tab open. When that block
 * isn't one of the reference's tabs here (either layout can move blocks out
 * of the reference, and Screen can be off), the reference's first tab is
 * open.
 */
export function useOpenReferenceBlock(
  context: BlockContext,
): [SheetFirstBlockId, (block: SheetFirstBlockId) => void] {
  const blocks = useSheetFirstBlocks("reference", context);
  const open = useBlockLayoutStore((state) => state.openBlocks.end);
  const setOpenBlock = useBlockLayoutStore((state) => state.setOpenBlock);

  const active =
    blocks.find((block) => block.id === open)?.id ?? blocks[0]?.id ?? "moves";
  return [active, (block) => setOpenBlock("end", block)];
}
