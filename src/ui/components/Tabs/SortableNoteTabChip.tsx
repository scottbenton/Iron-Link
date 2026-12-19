import { KeyboardEvent } from "react";

import { useSortableItem, useSortableList } from "../Sortable";
import { NoteTabChip, NoteTabChipProps } from "./NoteTabChip";

export type SortableNoteTabChipProps = Omit<
  NoteTabChipProps,
  "keyShortcuts" | "onKeyDown" | "chipRef" | "style" | "dragListeners"
>;

const KEY_SHORTCUTS = "Alt+Shift+ArrowLeft Alt+Shift+ArrowRight";

/**
 * A note's chip in a strip that can be reordered. A mouse or pen drags it;
 * Alt+Shift+Left and Right move it one place; Shift+F10 or the Menu key
 * opens its menu, as a right click or long press does.
 */
export function SortableNoteTabChip(props: SortableNoteTabChipProps) {
  const { tab } = props;
  const item = useSortableItem({ id: tab.id });
  const { ids, move } = useSortableList();

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (
      event.altKey &&
      event.shiftKey &&
      (event.key === "ArrowLeft" || event.key === "ArrowRight")
    ) {
      // Base UI would move focus to the neighbouring tab as well.
      event.preventDefault();
      (event as { preventBaseUIHandler?: () => void }).preventBaseUIHandler?.();
      const index = ids.indexOf(tab.id);
      move(tab.id, index + (event.key === "ArrowLeft" ? -1 : 1));
      return;
    }
    if (
      event.key === "ContextMenu" ||
      (event.key === "F10" && event.shiftKey)
    ) {
      event.preventDefault();
      // Opens the strip's context menu below the tab, as a right click would.
      const target = event.currentTarget;
      const rect = target.getBoundingClientRect();
      target.dispatchEvent(
        new MouseEvent("contextmenu", {
          bubbles: true,
          cancelable: true,
          clientX: rect.left,
          clientY: rect.bottom,
        }),
      );
    }
  };

  return (
    <NoteTabChip
      {...props}
      keyShortcuts={KEY_SHORTCUTS}
      onKeyDown={onKeyDown}
      chipRef={item.setNodeRef}
      style={item.style}
      dragListeners={item.listeners}
    />
  );
}
