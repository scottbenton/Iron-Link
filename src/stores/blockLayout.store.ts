import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  BlockId,
  BlockLayout,
  DEFAULT_BLOCK_LAYOUT,
  SlotId,
  readBlockLayout,
} from "pages/games/gamePageLayout/blocks/blockLayout";

export const blockLayoutLocalStorageKey = "iron-link-block-layout";

type OpenBlocks = Record<SlotId, BlockId>;

const DEFAULT_OPEN_BLOCKS: OpenBlocks = {
  start: "sheet",
  main: "notes",
  end: "moves",
};

interface BlockLayoutState {
  /**
   * Which blocks are in each of the game page's columns, and in what order.
   * This device's layout, never saved on the account.
   */
  layout: BlockLayout;
  /**
   * The block each slot is showing. Kept here, rather than in the slots, so
   * a collapsed column's rail can open one of them. Sheet First's reference
   * column opens `end`'s (`useOpenReferenceBlock`). Not saved between
   * visits.
   */
  openBlocks: OpenBlocks;
  setLayout: (layout: BlockLayout) => void;
  setOpenBlock: (slot: SlotId, block: BlockId) => void;
}

// The layout is the player's arrangement of the game page's blocks. It has
// its own key, so an older build, which has no layouts, never reads it and
// cannot throw away the widths and collapsed state it keeps.
export const useBlockLayoutStore = create<BlockLayoutState>()(
  persist(
    (set) => ({
      layout: DEFAULT_BLOCK_LAYOUT,
      openBlocks: DEFAULT_OPEN_BLOCKS,
      setLayout: (layout) => set({ layout }),
      setOpenBlock: (slot, block) => {
        // Sheet First's reference tab is the end slot's open block, so it
        // can be a block Notes First keeps in another slot. A slot whose
        // open block isn't in it shows its first block.
        set((state) => ({
          openBlocks: { ...state.openBlocks, [slot]: block },
        }));
      },
    }),
    {
      name: blockLayoutLocalStorageKey,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ layout: state.layout }),
      // Storage can hold anything an older build or a person put there.
      merge: (persisted, current) => {
        const layout = (persisted as Partial<BlockLayoutState> | undefined)
          ?.layout;
        return { ...current, layout: readBlockLayout(layout) };
      },
    },
  ),
);
