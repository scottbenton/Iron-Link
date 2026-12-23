import type { Announcements, ScreenReaderInstructions } from "@dnd-kit/core";
import type { TFunction } from "i18next";

/** Names an item by its id and its place in the list. */
export type GetSortableName = (id: string, index: number) => string;

export interface SortableMoveAnnouncementOptions {
  id: string;
  fromIndex: number;
  toIndex: number;
  count: number;
  getName: GetSortableName;
}

/**
 * What a screen reader hears when an item lands in a new place, by drag or
 * from the Move menu: its name, new position and the list's length. An item
 * named by its place, like a numbered rule, also gets its new name.
 */
export function getSortableMoveAnnouncement(
  t: TFunction,
  options: SortableMoveAnnouncementOptions,
): string {
  const { id, fromIndex, toIndex, count, getName } = options;
  const name = getName(id, fromIndex) || t("ui.common.unknown", "Unknown");
  const newName = getName(id, toIndex);
  if (newName && newName !== name) {
    return t(
      "ui.sortable.moved-renamed",
      "{{name}} moved to position {{position}} of {{count}}, and is now {{newName}}.",
      { name, newName, position: toIndex + 1, count },
    );
  }
  return t(
    "ui.sortable.moved",
    "{{name}} moved to position {{position}} of {{count}}.",
    { name, position: toIndex + 1, count },
  );
}

/**
 * dnd-kit's instructions and live announcements for a sortable list, read
 * by name and position. dnd-kit's own read the item's id, in English.
 */
export function getSortableAccessibility(
  t: TFunction,
  orderedIds: string[],
  getName: GetSortableName,
): {
  announcements: Announcements;
  screenReaderInstructions: ScreenReaderInstructions;
} {
  const count = orderedIds.length;
  const indexOf = (id: string | number) => orderedIds.indexOf(String(id));
  const name = (id: string | number) =>
    getName(String(id), indexOf(id)) || t("ui.common.unknown", "Unknown");
  const canceled = (id: string | number) =>
    t("ui.sortable.canceled", "Moving {{name}} canceled.", { name: name(id) });

  return {
    screenReaderInstructions: {
      draggable: t(
        "ui.sortable.instructions",
        "Press enter for a menu of moves. To drag, press space, use the arrow keys to move, then press space again to drop, or escape to cancel.",
      ),
    },
    announcements: {
      onDragStart: ({ active }) =>
        t(
          "ui.sortable.picked-up",
          "Picked up {{name}}, at position {{position}} of {{count}}.",
          { name: name(active.id), position: indexOf(active.id) + 1, count },
        ),
      onDragOver: ({ active, over }) =>
        over
          ? t(
              "ui.sortable.over",
              "{{name}} is at position {{position}} of {{count}}.",
              { name: name(active.id), position: indexOf(over.id) + 1, count },
            )
          : undefined,
      onDragEnd: ({ active, over }) =>
        over
          ? getSortableMoveAnnouncement(t, {
              id: String(active.id),
              fromIndex: indexOf(active.id),
              toIndex: indexOf(over.id),
              count,
              getName,
            })
          : canceled(active.id),
      onDragCancel: ({ active }) => canceled(active.id),
    },
  };
}
