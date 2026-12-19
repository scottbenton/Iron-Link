import {
  DndContext,
  type Modifier,
  type SensorDescriptor,
  type SensorOptions,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ReactNode, useCallback, useMemo, useRef } from "react";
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
import {
  clampToBounds,
  lockToHorizontalAxis,
  lockToVerticalAxis,
} from "./sortableModifiers";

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
 * on the list's own axis and inside the element that holds the items, so it
 * never makes the page or a scrolling strip wider. The page and the strip
 * still scroll while it is dragged near their edges. Each item calls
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

  // Each item's element, and while a drag is under way the dragged one's
  // starting box and the element that holds the items.
  const nodes = useRef(new Map<string, HTMLElement>());
  const drag = useRef<{ start: DOMRect; container: HTMLElement } | null>(null);
  const registerNode = useCallback((id: string, node: HTMLElement | null) => {
    if (node) nodes.current.set(id, node);
    else nodes.current.delete(id);
  }, []);
  const modifiers = useMemo<Modifier[]>(() => {
    const stayInside: Modifier = ({ transform }) => {
      const current = drag.current;
      if (!current) return transform;
      return clampToBounds(
        transform,
        current.start,
        current.container.getBoundingClientRect(),
      );
    };
    return [
      orientation === "horizontal" ? lockToHorizontalAxis : lockToVerticalAxis,
      stayInside,
    ];
  }, [orientation]);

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
      registerNode,
    }),
    [ids, getName, orientation, onMove, announce, t, registerNode],
  );

  return (
    <SortableListContext.Provider value={context}>
      <DndContext
        sensors={sensors ?? defaultSensors}
        collisionDetection={closestCenter}
        modifiers={modifiers}
        onDragStart={({ active }) => {
          const node = nodes.current.get(String(active.id));
          drag.current = node?.parentElement
            ? {
                start: node.getBoundingClientRect(),
                container: node.parentElement,
              }
            : null;
        }}
        onDragCancel={() => {
          drag.current = null;
        }}
        accessibility={getSortableAccessibility(t, ids, getName)}
        onDragEnd={({ active, over }) => {
          drag.current = null;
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
