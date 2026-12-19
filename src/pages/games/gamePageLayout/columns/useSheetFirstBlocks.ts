import { useBlockLayoutStore } from "stores/blockLayout.store";

import { ReferenceBlockId } from "../blocks/blockLayout";
import { SheetFirstSlotId } from "../blocks/sheetFirstLayout";
import { useGameLogUnreadCount } from "../hooks/useGameLogUnreadCount";
import { BlockDefinition, useBlocks } from "./columnSections";

export type SheetFirstBlock = Omit<BlockDefinition, "id"> & {
  id: ReferenceBlockId;
  /** New entries to count on the block's tab, for the Game Log. */
  unread?: number;
};

/**
 * The blocks Sheet First's layout puts in one of its slots, in order,
 * leaving out any that can't show on this device. The blocks are the same
 * on a character's page and the game's.
 */
export function useSheetFirstBlocks(slot: SheetFirstSlotId): SheetFirstBlock[] {
  const ids = useBlockLayoutStore((state) => state.sheetFirstLayout[slot]);
  const definitions = useBlocks("character");
  const gameLogUnread = useGameLogUnreadCount();

  return ids.flatMap((id) => {
    const block = definitions.find((candidate) => candidate.id === id);
    if (!block?.available) return [];
    return [
      {
        ...block,
        id,
        unread: id === "game-log" ? gameLogUnread : undefined,
      },
    ];
  });
}
