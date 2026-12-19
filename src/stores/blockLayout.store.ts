import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  BlockLayout,
  DEFAULT_BLOCK_LAYOUT,
  SlotId,
  readBlockLayout,
} from "pages/games/gamePageLayout/blocks/blockLayout";
import {
  DEFAULT_SHEET_FIRST_LAYOUT,
  SheetFirstBlockId,
  SheetFirstLayout,
  readSheetFirstLayout,
} from "pages/games/gamePageLayout/blocks/sheetFirstLayout";

export const blockLayoutLocalStorageKey = "iron-link-block-layout";

// Sheet First's reference tab is the end slot's open block, so it can be
// one of Sheet First's own blocks.
type OpenBlocks = Record<SlotId, SheetFirstBlockId>;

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
   * Which of the reference's blocks Sheet First keeps in the reference and
   * which in the center tabs. This device's, never saved on the account.
   */
  sheetFirstLayout: SheetFirstLayout;
  /**
   * The block each slot is showing. Kept here, rather than in the slots, so
   * a collapsed column's rail can open one of them. Sheet First's reference
   * column opens `end`'s (`useOpenReferenceBlock`). Not saved between
   * visits.
   */
  openBlocks: OpenBlocks;
  setLayout: (layout: BlockLayout) => void;
  setSheetFirstLayout: (layout: SheetFirstLayout) => void;
  setOpenBlock: (slot: SlotId, block: SheetFirstBlockId) => void;
}

// The layouts are the player's arrangement of the game page's blocks, one
// for Notes First and one for Sheet First. They have their own key, so an
// older build, which has no layouts, never reads it and cannot throw away
// the widths and collapsed state it keeps.
export const useBlockLayoutStore = create<BlockLayoutState>()(
  persist(
    (set) => ({
      layout: DEFAULT_BLOCK_LAYOUT,
      sheetFirstLayout: DEFAULT_SHEET_FIRST_LAYOUT,
      openBlocks: DEFAULT_OPEN_BLOCKS,
      setLayout: (layout) => set({ layout }),
      setSheetFirstLayout: (sheetFirstLayout) => set({ sheetFirstLayout }),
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
      partialize: (state) => ({
        layout: state.layout,
        sheetFirstLayout: state.sheetFirstLayout,
      }),
      // Storage can hold anything an older build or a person put there.
      merge: (persisted, current) => {
        const stored = persisted as Partial<BlockLayoutState> | undefined;
        return {
          ...current,
          layout: readBlockLayout(stored?.layout),
          sheetFirstLayout: readSheetFirstLayout(stored?.sheetFirstLayout),
        };
      },
    },
  ),
);
