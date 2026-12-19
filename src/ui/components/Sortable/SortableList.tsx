import {
  DndContext,
  type SensorDescriptor,
  type SensorOptions,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ReactNode, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useSortableSensors } from "../../hooks/useSortableSensors";
import { useAnnounce } from "../Announcer";
import {
  GetSortableName,
  getSortableAccessibility,
  getSortableMoveAnnouncement,
} from "./getSortableAccessibility";
import {
  SortableListContext,
  SortableListContextValue,
} from "./sortableListContext";
import { lockToHorizontalAxis, lockToVerticalAxis } from "./sortableModifiers";

export interface SortableListProps {
  /** The items' ids, in their current order. */
  ids: string[];
  /** The item's name for announcements and the Move menu. */
  getName: GetSortableName;
  /** Puts the item at `toIndex`, after a drop or a Move menu choice. */
  onMove: (id: string, toIndex: number) => void;
  /** The direction items run in; vertical by default. */
  orientation?: "vertical" | "horizontal";
  /**
   * What can start a drag; `useSortableSensors` (pointer, and Space on the
   * handle) by default.
   */
  sensors?: SensorDescriptor<SensorOptions>[];
  children: ReactNode;
}

/**
 * A list people reorder, by dragging a `SortableHandle` (pointer, or Space
 * and the arrow keys) or from the handle's Move menu. A dragged item stays
 * on the list's own axis. Each item calls
 * `useSortableItem` with its id; moves are announced by name and position.
 */
export function SortableList(props: SortableListProps) {
  const {
    ids,
    getName,
    onMove,
    orientation = "vertical",
    sensors,
    children,
  } = props;
  const { t } = useTranslation();
  const announce = useAnnounce();
  const defaultSensors = useSortableSensors();

  const context = useMemo<SortableListContextValue>(
    () => ({
      ids,
      getName,
      orientation,
      move: (id, toIndex) => {
        const fromIndex = ids.indexOf(id);
        if (fromIndex < 0 || toIndex < 0 || toIndex >= ids.length) return;
        if (fromIndex === toIndex) return;
        onMove(id, toIndex);
        announce(
          getSortableMoveAnnouncement(t, {
            id,
            fromIndex,
            toIndex,
            count: ids.length,
            getName,
          }),
        );
      },
    }),
    [ids, getName, orientation, onMove, announce, t],
  );

  return (
    <SortableListContext.Provider value={context}>
      <DndContext
        sensors={sensors ?? defaultSensors}
        collisionDetection={closestCenter}
        modifiers={[
          orientation === "horizontal"
            ? lockToHorizontalAxis
            : lockToVerticalAxis,
        ]}
        accessibility={getSortableAccessibility(t, ids, getName)}
        onDragEnd={({ active, over }) => {
          if (!over || active.id === over.id) return;
          const toIndex = ids.indexOf(String(over.id));
          if (toIndex >= 0 && ids.includes(String(active.id))) {
            onMove(String(active.id), toIndex);
          }
        }}
      >
        <SortableContext
          items={ids}
          strategy={
            orientation === "horizontal"
              ? horizontalListSortingStrategy
              : verticalListSortingStrategy
          }
        >
          {children}
        </SortableContext>
      </DndContext>
    </SortableListContext.Provider>
  );
}
