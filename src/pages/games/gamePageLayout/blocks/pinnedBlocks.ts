import { ReactNode, createContext, useContext } from "react";

import { BlockId } from "./blockLayout";

/** A block that shows as a pinned tab in the notes' own strip. */
export interface PinnedBlock {
  id: BlockId;
  label: string;
  /** New items since it was last open, such as the Game Log's. */
  unread?: number;
  /** What the strip shows while this block's tab is open. */
  content: ReactNode;
}

export interface PinnedBlocks {
  blocks: PinnedBlock[];
  /** The slot's open block: Notes, or one of the pinned blocks. */
  open: BlockId;
  onOpenChange: (block: BlockId) => void;
}

// The blocks that share the main slot with Notes. The notes show them as
// pinned tabs before their own, so the slot has one strip of tabs. Null
// where the notes have their slot to themselves, or are on a page that
// isn't built from the block layout (phones and Sheet First).
export const PinnedBlocksContext = createContext<PinnedBlocks | null>(null);

export function usePinnedBlocks() {
  return useContext(PinnedBlocksContext);
}
