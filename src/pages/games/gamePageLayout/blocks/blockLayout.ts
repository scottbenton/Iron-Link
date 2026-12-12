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

/** The blocks of Sheet First's reference column. */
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

/** Which blocks are in which slot, and in what order. */
export interface BlockLayout {
  /** Changes when a saved layout could no longer be read as it is. */
  format: 1;
  start: BlockId[];
  main: BlockId[];
  end: BlockId[];
}

/** Notes First: the sheet's tabs in the start column, the Notes in main. */
export const DEFAULT_BLOCK_LAYOUT: BlockLayout = {
  format: 1,
  start: ["sheet", "assets", "tracks"],
  main: ["notes"],
  end: ["moves", "oracles", "game-log", "second-screen"],
};

const ALL_BLOCKS: BlockId[] = SLOT_IDS.flatMap(
  (slot) => DEFAULT_BLOCK_LAYOUT[slot],
);
const BLOCK_IDS = new Set<string>(ALL_BLOCKS);

function defaultSlotOf(block: BlockId): SlotId {
  return SLOT_IDS.find((slot) => DEFAULT_BLOCK_LAYOUT[slot].includes(block))!;
}

function isBlockId(value: unknown): value is BlockId {
  return typeof value === "string" && BLOCK_IDS.has(value);
}

/**
 * Reads a layout from storage, which may be from another build or edited by
 * hand. A block id that isn't known is ignored, a block listed twice keeps
 * its first place, and a block the layout doesn't mention goes to the end of
 * its default slot. Anything that isn't a layout this build can read, or that
 * leaves the main slot with no block but Screen, is the default layout: the
 * page needs a block in main that always shows. A block that isn't
 * available, such as Screen with Second Screen off, stays in the layout and
 * is left out when the page shows it.
 */
export function readBlockLayout(stored: unknown): BlockLayout {
  if (typeof stored !== "object" || stored === null) {
    return DEFAULT_BLOCK_LAYOUT;
  }
  const record = stored as Record<string, unknown>;
  if (record.format !== 1) return DEFAULT_BLOCK_LAYOUT;
  if (!SLOT_IDS.every((slot) => Array.isArray(record[slot]))) {
    return DEFAULT_BLOCK_LAYOUT;
  }

  const placed = new Set<BlockId>();
  const layout: BlockLayout = { format: 1, start: [], main: [], end: [] };
  for (const slot of SLOT_IDS) {
    for (const id of record[slot] as unknown[]) {
      if (isBlockId(id) && !placed.has(id)) {
        placed.add(id);
        layout[slot].push(id);
      }
    }
  }
  for (const id of ALL_BLOCKS) {
    if (!placed.has(id)) layout[defaultSlotOf(id)].push(id);
  }

  return layout.main.some((id) => id !== "second-screen")
    ? layout
    : DEFAULT_BLOCK_LAYOUT;
}

/** The slot a layout puts a block in. */
export function slotOf(layout: BlockLayout, block: BlockId): SlotId {
  return (
    SLOT_IDS.find((slot) => layout[slot].includes(block)) ??
    defaultSlotOf(block)
  );
}

/**
 * The layout with one block moved to a slot. Back in its default slot a
 * block returns to its default place, after the blocks that come before it
 * there by default; in any other slot it goes last. The other blocks keep
 * their order, and the layout it was given is left as it was. The layout
 * comes back unchanged when the block is already in the slot, or when the
 * move would leave the main slot with no block but Screen, which
 * readBlockLayout would not keep.
 */
export function moveBlock(
  layout: BlockLayout,
  block: BlockId,
  slot: SlotId,
): BlockLayout {
  if (layout[slot].includes(block)) return layout;
  const moved: BlockLayout = { format: 1, start: [], main: [], end: [] };
  for (const from of SLOT_IDS) {
    moved[from] = layout[from].filter((id) => id !== block);
  }
  if (!moved.main.some((id) => id !== "second-screen")) return layout;
  if (slot !== defaultSlotOf(block)) {
    moved[slot].push(block);
    return moved;
  }
  const before = DEFAULT_BLOCK_LAYOUT[slot].slice(
    0,
    DEFAULT_BLOCK_LAYOUT[slot].indexOf(block),
  );
  const lastBefore = Math.max(
    ...before.map((id) => moved[slot].indexOf(id)),
    -1,
  );
  moved[slot].splice(lastBefore + 1, 0, block);
  return moved;
}
