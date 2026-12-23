import { arrayMove } from "@dnd-kit/sortable";
import { ReactNode, useCallback, useState } from "react";

import { SortableList } from "ui/components/Sortable";

export interface WorldConfigurationSortListProps<T extends { id: string }> {
  items: T[];
  /** The item's name at `index`, for announcements. */
  getLabel: (item: T, index: number) => string;
  // While a returned promise is pending, the moved order stays on screen.
  // Afterwards the list shows `items` again: the saved order, or the old one
  // if saving failed.
  onReorder: (ids: string[]) => Promise<unknown> | void;
  renderItem: (item: T, index: number) => ReactNode;
}

/** A world settings list that editors reorder by drag or a Move menu. */
export function WorldConfigurationSortList<T extends { id: string }>(
  props: WorldConfigurationSortListProps<T>,
) {
  const { items, getLabel, onReorder, renderItem } = props;

  const [pendingIds, setPendingIds] = useState<string[]>();
  const itemsById = new Map(items.map((item) => [item.id, item]));
  const ordered =
    pendingIds?.length === items.length &&
    pendingIds.every((id) => itemsById.has(id))
      ? pendingIds.map((id) => itemsById.get(id) as T)
      : items;
  const orderedIds = ordered.map((item) => item.id);

  const getName = (id: string, index: number) => {
    const item = itemsById.get(id);
    return item ? getLabel(item, index) : id;
  };

  const handleMove = useCallback(
    (id: string, toIndex: number) => {
      const from = orderedIds.indexOf(id);
      if (from < 0) return;
      const ids = arrayMove(orderedIds, from, toIndex);
      const saving = onReorder(ids);
      if (saving) {
        setPendingIds(ids);
        saving
          .catch(() => {})
          .finally(() =>
            setPendingIds((current) => (current === ids ? undefined : current)),
          );
      }
    },
    [orderedIds, onReorder],
  );

  return (
    <SortableList ids={orderedIds} getName={getName} onMove={handleMove}>
      {ordered.map(renderItem)}
    </SortableList>
  );
}
