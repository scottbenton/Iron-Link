import { useEffect } from "react";
import { flushSync } from "react-dom";

import {
  ModifierKeys,
  useAccessibilityState,
} from "stores/accessibility.store";
import { useBlockLayoutStore } from "stores/blockLayout.store";
import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import {
  BlockId,
  SLOT_IDS,
  SlotId,
  slotHeadingId,
} from "../blocks/blockLayout";
import { sheetFirstSlotOf } from "../blocks/sheetFirstLayout";
import { useIsBlockLayoutPage } from "./useIsBlockLayoutPage";

export const GAME_TAB_ID = "game-tabs";
// The headings of the Sheet First page's sheet (or game overview) and
// reference. The block layout's columns take their heading ids from
// slotHeadingId, and phones show one section at a time and keep neither.
export const OVERVIEW_ID = "game-overview-heading";
export const NOTES_ID = "game-notes";
export const REFERENCE_ID = "game-reference-heading";

// Focuses the first of the ids that is in the page and not in a hidden
// panel.
export function focusFirstElement(ids: string[]) {
  for (const id of ids) {
    const element = document.getElementById(id);
    if (element && !element.closest("[hidden]")) {
      element.focus();
      return true;
    }
  }
  return false;
}

// Sheet First keeps the notes in the center tabs or the reference, mounted
// but hidden while another tab is open: open their tab first, and the
// reference if it is collapsed. Notes First may put the notes in any slot,
// so open their tab there first, and the slot's sidebar if it is collapsed.
export function focusNotes(layoutActive = false) {
  if (focusFirstElement([NOTES_ID])) return;
  if (!document.getElementById(NOTES_ID)) return;
  if (layoutActive) {
    const { layout, openBlocks, setOpenBlock } = useBlockLayoutStore.getState();
    const slot = SLOT_IDS.find((candidate) =>
      layout[candidate].includes("notes"),
    );
    if (slot && openBlocks[slot] !== "notes") {
      flushSync(() => setOpenBlock(slot, "notes"));
    }
    if (slot) {
      focusInSidebar(NOTES_ID, () => expandSlot(slot));
      return;
    }
  } else {
    const { sheetFirstLayout, setOpenBlock } = useBlockLayoutStore.getState();
    if (sheetFirstSlotOf(sheetFirstLayout, "notes") === "reference") {
      flushSync(() => setOpenBlock("end", "notes"));
      focusInSidebar(NOTES_ID, () =>
        useGamePageLayoutStore.getState().setReferenceCollapsed(false),
      );
      return;
    }
    flushSync(() => {
      const layout = useGamePageLayoutStore.getState();
      layout.setSheetFirstTab("notes");
      layout.setSheetFirstOverviewTab("notes");
    });
  }
  focusFirstElement([NOTES_ID]);
}

// Focuses a heading in a sidebar, opening the sidebar first when it is
// collapsed. A sidebar that can't stay open at this width keeps to its rail,
// so focus goes to the rail's first button, which opens it.
export function focusInSidebar(id: string, expand: () => void) {
  if (focusFirstElement([id])) return;
  if (!document.getElementById(id)) return;
  flushSync(expand);
  if (focusFirstElement([id])) return;
  const sidebar = document.getElementById(id)?.closest("[data-collapsed]");
  const railButton = Array.from(
    sidebar?.querySelectorAll<HTMLElement>("button") ?? [],
  ).find((button) => !button.closest("[hidden]"));
  railButton?.focus();
}

function expandSlot(slot: SlotId) {
  const layout = useGamePageLayoutStore.getState();
  if (slot === "start") layout.setSheetCollapsed(false);
  if (slot === "end") layout.setReferenceCollapsed(false);
}

// Focuses the heading of the slot that holds a block in the layout.
function focusBlockSlot(block: BlockId) {
  const layout = useBlockLayoutStore.getState().layout;
  const slot = SLOT_IDS.find((candidate) => layout[candidate].includes(block));
  if (slot) focusInSidebar(slotHeadingId(slot), () => expandSlot(slot));
}

export function useGameKeybinds() {
  const modifierKey = useAccessibilityState((state) => state.modifierKey);
  const keybinds = useAccessibilityState((state) => state.keybinds);
  const layoutActive = useIsBlockLayoutPage();

  useEffect(() => {
    // Keybinds hold each key's `code`, so Option on macOS (which changes
    // `key`: Option+1 is "¡") still matches.
    const actionsByCode = Object.fromEntries(
      Object.entries(keybinds).map(([action, code]) => [code, action]),
    );
    function handleKeydown(event: KeyboardEvent) {
      const eventKey = actionsByCode[event.code];
      if (!modifierKey || !eventKey) return;
      const isModifierKeyPressed =
        (modifierKey === ModifierKeys.Alt && event.altKey) ||
        (modifierKey === ModifierKeys.Control && event.ctrlKey) ||
        (modifierKey === ModifierKeys.Meta && event.metaKey);
      if (!isModifierKeyPressed) return;

      // The shortcut is ours, so the browser doesn't also act on it (Ctrl+1
      // would switch tabs).
      event.preventDefault();
      if (eventKey === "game-bar") {
        focusFirstElement([GAME_TAB_ID]);
      } else if (eventKey === "overview-section") {
        if (layoutActive) {
          focusBlockSlot("sheet");
        } else {
          focusFirstElement([OVERVIEW_ID]);
        }
      } else if (eventKey === "notes-section") {
        focusNotes(layoutActive);
      } else if (eventKey === "reference-section") {
        if (layoutActive) {
          focusBlockSlot("moves");
        } else {
          focusInSidebar(REFERENCE_ID, () =>
            useGamePageLayoutStore.getState().setReferenceCollapsed(false),
          );
        }
      }
    }
    if (modifierKey) {
      window.addEventListener("keydown", handleKeydown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeydown);
    };
  }, [keybinds, layoutActive, modifierKey]);
}
