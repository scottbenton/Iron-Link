import { BlockId } from "./blockLayout";
import {
  SlotLayout,
  SlotLayoutSpec,
  moveSlotBlock,
  readSlotLayout,
  slotOfBlock,
} from "./slotLayout";

/**
 * A Sheet First block's stable id: the game page's blocks, and Sheet
 * First's own Impacts and Legacy (or Experience), which Notes First keeps
 * inside the sheet block. Never reused: a saved layout refers to it.
 */
export type SheetFirstBlockId = BlockId | "legacy";

/**
 * Where Sheet First can put a block: the center tabs, under the band with
 * the character (or the game), or the reference column.
 */
export type SheetFirstSlotId = "tabs" | "reference";

export const SHEET_FIRST_SLOT_IDS: readonly SheetFirstSlotId[] = [
  "tabs",
  "reference",
];

export type SheetFirstLayout = SlotLayout<SheetFirstSlotId, SheetFirstBlockId>;

/**
 * The sheet's blocks in the center tabs, Notes last, and the rest in the
 * reference. A character's page and the game's share it: each leaves out
 * the blocks it doesn't have (the sheet block on a character's page, whose
 * band shows the character, and Impacts and Legacy on the game's).
 */
export const DEFAULT_SHEET_FIRST_LAYOUT: SheetFirstLayout = {
  format: 1,
  tabs: ["sheet", "assets", "tracks", "legacy", "notes"],
  reference: ["moves", "oracles", "game-log", "second-screen"],
};

// The blocks that show on both pages whatever the device. Each slot needs
// one, so neither the tabs nor the reference is ever empty.
const ALWAYS_SHOWN: readonly SheetFirstBlockId[] = [
  "assets",
  "tracks",
  "notes",
  "moves",
  "oracles",
  "game-log",
];

/** Sheet First's layout. Notes stays last wherever it is. */
export const SHEET_FIRST_LAYOUT: SlotLayoutSpec<
  SheetFirstSlotId,
  SheetFirstBlockId
> = {
  slots: SHEET_FIRST_SLOT_IDS,
  defaults: DEFAULT_SHEET_FIRST_LAYOUT,
  isUsable: (layout) =>
    SHEET_FIRST_SLOT_IDS.every((slot) =>
      layout[slot].some((id) => ALWAYS_SHOWN.includes(id)),
    ),
  anchoredLast: ["notes"],
};

/** Reads a Sheet First layout from storage (see `readSlotLayout`). */
export function readSheetFirstLayout(stored: unknown): SheetFirstLayout {
  return readSlotLayout(SHEET_FIRST_LAYOUT, stored);
}

/** The slot a Sheet First layout puts a block in. */
export function sheetFirstSlotOf(
  layout: SheetFirstLayout,
  block: SheetFirstBlockId,
): SheetFirstSlotId {
  return slotOfBlock(SHEET_FIRST_LAYOUT, layout, block);
}

/** A Sheet First layout with one block moved (see `moveSlotBlock`). */
export function moveSheetFirstBlock(
  layout: SheetFirstLayout,
  block: SheetFirstBlockId,
  slot: SheetFirstSlotId,
): SheetFirstLayout {
  return moveSlotBlock(SHEET_FIRST_LAYOUT, layout, block, slot);
}
