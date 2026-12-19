import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { CSSProperties } from "react";

import { prefersReducedMotion } from "../../theme/uiMotion";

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
  const sortable = useSortable({
    id,
    disabled,
    transition: prefersReducedMotion() ? null : undefined,
  });
  const style: CSSProperties = {
    // Translate only: dnd-kit's scale would squash an item while it passes
    // a narrower or shorter neighbour.
    transform: CSS.Translate.toString(sortable.transform),
    transition: sortable.transition,
    zIndex: sortable.isDragging ? 1 : undefined,
  };
  return {
    id,
    disabled: !!disabled,
    setNodeRef: sortable.setNodeRef,
    style,
    isDragging: sortable.isDragging,
    setActivatorNodeRef: sortable.setActivatorNodeRef,
    attributes: sortable.attributes,
    listeners: sortable.listeners,
  };
}

export type SortableItem = ReturnType<typeof useSortableItem>;
