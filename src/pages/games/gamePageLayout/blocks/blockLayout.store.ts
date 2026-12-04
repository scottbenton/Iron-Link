import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  BlockId,
  BlockLayout,
  DEFAULT_BLOCK_LAYOUT,
  SlotId,
  readBlockLayout,
} from "./blockLayout";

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
   * a collapsed column's rail can open one of them. Not saved between
   * visits, as the columns' open tabs aren't today.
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
    (set, get) => ({
      layout: DEFAULT_BLOCK_LAYOUT,
      openBlocks: DEFAULT_OPEN_BLOCKS,
      setLayout: (layout) => set({ layout }),
      setOpenBlock: (slot, block) => {
        // A rail button opens a block of its own slot.
        if (!get().layout[slot].includes(block)) return;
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
