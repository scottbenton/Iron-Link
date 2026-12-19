import {
  SlotLayout,
  SlotLayoutSpec,
  moveSlotBlock,
  readSlotLayout,
  slotOfBlock,
} from "./slotLayout";

/** A block's stable id. Never reused: a saved layout refers to it. */
export type BlockId =
  | "sheet"
  | "assets"
  | "tracks"
  | "moves"
  | "oracles"
  | "game-log"
  | "second-screen"
  | "notes";

/**
 * The blocks Sheet First lays out: the reference column's by default, each
 * of which can move to the center tabs.
 */
export type ReferenceBlockId = Extract<
  BlockId,
  "moves" | "oracles" | "game-log" | "second-screen"
>;

export const REFERENCE_BLOCK_IDS: readonly ReferenceBlockId[] = [
  "moves",
  "oracles",
  "game-log",
  "second-screen",
];

/** One of the game page's three columns. */
export type SlotId = "start" | "main" | "end";

export const SLOT_IDS: readonly SlotId[] = ["start", "main", "end"];

/** The id of a slot's heading, which the keybinds focus. */
export function slotHeadingId(slot: SlotId): string {
  return `game-${slot}-heading`;
}

/**
 * The block a slot shows: the one last opened there while the slot still
 * has it, otherwise the slot's first block. Nothing for an empty slot.
 */
export function resolveActiveBlock(
  blocks: readonly { id: BlockId }[],
  open: BlockId | undefined,
): BlockId | undefined {
  return blocks.find((block) => block.id === open)?.id ?? blocks[0]?.id;
}

/** Notes First: which blocks are in which column, and in what order. */
export type BlockLayout = SlotLayout<SlotId, BlockId>;

/** Notes First: the sheet's tabs in the start column, the Notes in main. */
export const DEFAULT_BLOCK_LAYOUT: BlockLayout = {
  format: 1,
  start: ["sheet", "assets", "tracks"],
  main: ["notes"],
  end: ["moves", "oracles", "game-log", "second-screen"],
};

/**
 * Notes First's layout. Its main column needs a block that always shows,
 * so a layout leaving main with no block but Screen is one it can't use.
 */
export const NOTES_FIRST_LAYOUT: SlotLayoutSpec<SlotId, BlockId> = {
  slots: SLOT_IDS,
  defaults: DEFAULT_BLOCK_LAYOUT,
  isUsable: (layout) => layout.main.some((id) => id !== "second-screen"),
};

/** Reads a Notes First layout from storage (see `readSlotLayout`). */
export function readBlockLayout(stored: unknown): BlockLayout {
  return readSlotLayout(NOTES_FIRST_LAYOUT, stored);
}

/** The slot a Notes First layout puts a block in. */
export function slotOf(layout: BlockLayout, block: BlockId): SlotId {
  return slotOfBlock(NOTES_FIRST_LAYOUT, layout, block);
}

/** A Notes First layout with one block moved (see `moveSlotBlock`). */
export function moveBlock(
  layout: BlockLayout,
  block: BlockId,
  slot: SlotId,
): BlockLayout {
  return moveSlotBlock(NOTES_FIRST_LAYOUT, layout, block, slot);
}
