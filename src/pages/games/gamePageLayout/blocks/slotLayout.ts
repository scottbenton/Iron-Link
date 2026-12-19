/** Which blocks are in which of a layout's slots, and in what order. */
export type SlotLayout<Slot extends string, Block extends string> = {
  /** Changes when a saved layout could no longer be read as it is. */
  format: 1;
} & Record<Slot, Block[]>;

/** A kind of layout: its slots, where each block starts, and what it keeps. */
export interface SlotLayoutSpec<Slot extends string, Block extends string> {
  slots: readonly Slot[];
  defaults: SlotLayout<Slot, Block>;
  /**
   * Whether the page can show a layout, such as one that leaves a slot that
   * must show something with a block in it. A layout it can't is the
   * default when read, and a move that would make one doesn't happen.
   */
  isUsable: (layout: SlotLayout<Slot, Block>) => boolean;
  /**
   * Blocks that stay at the end of whichever slot holds them, such as Sheet
   * First's Notes: a block moved into the slot goes before them.
   */
  anchoredLast?: readonly Block[];
}

function allBlocks<Slot extends string, Block extends string>(
  spec: SlotLayoutSpec<Slot, Block>,
): Block[] {
  return spec.slots.flatMap((slot) => spec.defaults[slot]);
}

function defaultSlotOf<Slot extends string, Block extends string>(
  spec: SlotLayoutSpec<Slot, Block>,
  block: Block,
): Slot {
  return spec.slots.find((slot) => spec.defaults[slot].includes(block))!;
}

function emptyLayout<Slot extends string, Block extends string>(
  spec: SlotLayoutSpec<Slot, Block>,
): SlotLayout<Slot, Block> {
  const layout = { format: 1 } as SlotLayout<Slot, Block>;
  for (const slot of spec.slots) {
    (layout as Record<Slot, Block[]>)[slot] = [];
  }
  return layout;
}

/**
 * Reads a layout from storage, which may be from another build or edited by
 * hand. A block id that isn't one of the spec's is ignored, a block listed
 * twice keeps its first place, and a block the layout doesn't mention goes
 * to the end of its default slot. Anything that isn't a layout this build
 * can read, or that the spec can't use, is the default layout. A block that
 * isn't available, such as Screen with Second Screen off, stays in the
 * layout and is left out when the page shows it.
 */
export function readSlotLayout<Slot extends string, Block extends string>(
  spec: SlotLayoutSpec<Slot, Block>,
  stored: unknown,
): SlotLayout<Slot, Block> {
  if (typeof stored !== "object" || stored === null) return spec.defaults;
  const record = stored as Record<string, unknown>;
  if (record.format !== 1) return spec.defaults;
  if (!spec.slots.every((slot) => Array.isArray(record[slot]))) {
    return spec.defaults;
  }

  const known = new Set<string>(allBlocks(spec));
  const placed = new Set<Block>();
  const layout = emptyLayout(spec);
  for (const slot of spec.slots) {
    for (const id of record[slot] as unknown[]) {
      if (typeof id === "string" && known.has(id) && !placed.has(id as Block)) {
        placed.add(id as Block);
        layout[slot].push(id as Block);
      }
    }
  }
  for (const id of allBlocks(spec)) {
    if (!placed.has(id)) layout[defaultSlotOf(spec, id)].push(id);
  }

  return spec.isUsable(layout) ? layout : spec.defaults;
}

/** The slot a layout puts a block in. */
export function slotOfBlock<Slot extends string, Block extends string>(
  spec: SlotLayoutSpec<Slot, Block>,
  layout: SlotLayout<Slot, Block>,
  block: Block,
): Slot {
  return (
    spec.slots.find((slot) => layout[slot].includes(block)) ??
    defaultSlotOf(spec, block)
  );
}

/**
 * The layout with one block moved to a slot. Back in its default slot a
 * block returns to its default place, after the blocks that come before it
 * there by default; in any other slot it goes last, though before any block
 * the spec anchors last. The other blocks keep
 * their order, and the layout it was given is left as it was. The layout
 * comes back unchanged when the block is already in the slot, or when the
 * spec couldn't use the layout the move would make.
 */
export function moveSlotBlock<Slot extends string, Block extends string>(
  spec: SlotLayoutSpec<Slot, Block>,
  layout: SlotLayout<Slot, Block>,
  block: Block,
  slot: Slot,
): SlotLayout<Slot, Block> {
  if (layout[slot].includes(block)) return layout;
  const moved = emptyLayout(spec);
  for (const from of spec.slots) {
    (moved as Record<Slot, Block[]>)[from] = layout[from].filter(
      (id) => id !== block,
    );
  }
  if (slot !== defaultSlotOf(spec, block)) {
    const anchored = moved[slot].findIndex((id) =>
      spec.anchoredLast?.includes(id),
    );
    moved[slot].splice(
      anchored === -1 ? moved[slot].length : anchored,
      0,
      block,
    );
  } else {
    const defaults = spec.defaults[slot];
    const before = defaults.slice(0, defaults.indexOf(block));
    const lastBefore = Math.max(
      ...before.map((id) => moved[slot].indexOf(id)),
      -1,
    );
    moved[slot].splice(lastBefore + 1, 0, block);
  }
  return spec.isUsable(moved) ? moved : layout;
}
