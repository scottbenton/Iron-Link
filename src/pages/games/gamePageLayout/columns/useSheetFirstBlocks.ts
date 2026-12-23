import { useBlockLayoutStore } from "stores/blockLayout.store";

import { SheetFirstSlotId } from "../blocks/sheetFirstLayout";
import { useGameLogUnreadCount } from "../hooks/useGameLogUnreadCount";
import { BlockContext } from "./columnSections";
import {
  SheetFirstBlockDefinition,
  useSheetFirstBlockDefinitions,
} from "./useSheetFirstBlockDefinitions";

export type SheetFirstBlock = SheetFirstBlockDefinition & {
  /** New entries to count on the block's tab, for the Game Log. */
  unread?: number;
};

/**
 * The blocks Sheet First's layout puts in one of its slots, in order,
 * leaving out any this page doesn't have or this device can't show.
 */
export function useSheetFirstBlocks(
  slot: SheetFirstSlotId,
  context: BlockContext,
): SheetFirstBlock[] {
  const ids = useBlockLayoutStore((state) => state.sheetFirstLayout[slot]);
  const definitions = useSheetFirstBlockDefinitions(context);
  const gameLogUnread = useGameLogUnreadCount();

  return ids.flatMap((id) => {
    const block = definitions.find((candidate) => candidate.id === id);
    if (!block?.available) return [];
    return [
      { ...block, unread: id === "game-log" ? gameLogUnread : undefined },
    ];
  });
}
