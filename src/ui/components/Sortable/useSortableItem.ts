import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type CSSProperties, useCallback } from "react";

import { prefersReducedMotion } from "../../theme/uiMotion";
import { useSortableList } from "./useSortableList";

export interface UseSortableItemOptions {
  id: string;
  disabled?: boolean;
}

/**
 * One item of a SortableList. Put `setNodeRef` and `style` on the element
 * that moves, and pass the result to its `SortableHandle`. Items jump into
 * place, without sliding, when motion is reduced.
 */
export function useSortableItem(options: UseSortableItemOptions) {
  const { id, disabled } = options;
  const { registerNode } = useSortableList();
  const sortable = useSortable({
    id,
    disabled,
    transition: prefersReducedMotion() ? null : undefined,
  });
  const { setNodeRef: setSortableNodeRef } = sortable;
  const setNodeRef = useCallback(
    (node: HTMLElement | null) => {
      setSortableNodeRef(node);
      registerNode(id, node);
    },
    [setSortableNodeRef, registerNode, id],
  );
  const style: CSSProperties = {
    // Translate only: dnd-kit's scale would squash an item while it passes
    // a narrower or shorter neighbour.
    transform: CSS.Translate.toString(sortable.transform),
    // Always dnd-kit's own, or none. An item such as a card may carry its
    // own transform transition, which would otherwise ease a dropped item
    // from its drag offset into its new place, so it seemed to jump past it.
    transition: sortable.transition ?? "none",
    zIndex: sortable.isDragging ? 1 : undefined,
  };
  return {
    id,
    disabled: !!disabled,
    setNodeRef,
    style,
    isDragging: sortable.isDragging,
    setActivatorNodeRef: sortable.setActivatorNodeRef,
    attributes: sortable.attributes,
    listeners: sortable.listeners,
  };
}

export type SortableItem = ReturnType<typeof useSortableItem>;
