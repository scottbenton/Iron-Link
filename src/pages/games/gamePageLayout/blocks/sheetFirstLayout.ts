import { REFERENCE_BLOCK_IDS, ReferenceBlockId } from "./blockLayout";
import {
  SlotLayout,
  SlotLayoutSpec,
  moveSlotBlock,
  readSlotLayout,
  slotOfBlock,
} from "./slotLayout";

/**
 * Where Sheet First can put a block: the reference column, or the center
 * tabs, between the sheet's (or the game overview's) own tabs and Notes.
 */
export type SheetFirstSlotId = "reference" | "tabs";

export const SHEET_FIRST_SLOT_IDS: readonly SheetFirstSlotId[] = [
  "reference",
  "tabs",
];

export type SheetFirstLayout = SlotLayout<SheetFirstSlotId, ReferenceBlockId>;

/** Every block in the reference, none in the center tabs. */
export const DEFAULT_SHEET_FIRST_LAYOUT: SheetFirstLayout = {
  format: 1,
  reference: [...REFERENCE_BLOCK_IDS],
  tabs: [],
};

/**
 * Sheet First's layout. The reference column needs a block that always
 * shows, so a layout leaving it with no block but Screen is one it can't
 * use.
 */
export const SHEET_FIRST_LAYOUT: SlotLayoutSpec<
  SheetFirstSlotId,
  ReferenceBlockId
> = {
  slots: SHEET_FIRST_SLOT_IDS,
  defaults: DEFAULT_SHEET_FIRST_LAYOUT,
  isUsable: (layout) => layout.reference.some((id) => id !== "second-screen"),
};

/** Reads a Sheet First layout from storage (see `readSlotLayout`). */
export function readSheetFirstLayout(stored: unknown): SheetFirstLayout {
  return readSlotLayout(SHEET_FIRST_LAYOUT, stored);
}

/** The slot a Sheet First layout puts a block in. */
export function sheetFirstSlotOf(
  layout: SheetFirstLayout,
  block: ReferenceBlockId,
): SheetFirstSlotId {
  return slotOfBlock(SHEET_FIRST_LAYOUT, layout, block);
}

/** A Sheet First layout with one block moved (see `moveSlotBlock`). */
export function moveSheetFirstBlock(
  layout: SheetFirstLayout,
  block: ReferenceBlockId,
  slot: SheetFirstSlotId,
): SheetFirstLayout {
  return moveSlotBlock(SHEET_FIRST_LAYOUT, layout, block, slot);
}
