import { useEffect } from "react";
import { flushSync } from "react-dom";

import {
  ModifierKeys,
  useAccessibilityState,
} from "stores/accessibility.store";
import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { BlockId, SLOT_IDS, slotHeadingId } from "../blocks/blockLayout";
import { useBlockLayoutStore } from "../blocks/blockLayout.store";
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

// The Sheet First layout keeps the notes in the sheet's (or the overview's)
// last tab, mounted but hidden while another tab is open: open that tab
// first. With a block layout, the notes may be in any slot, so open their
// tab there first.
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
  } else {
    flushSync(() => {
      const layout = useGamePageLayoutStore.getState();
      layout.setSheetFirstTab("notes");
      layout.setSheetFirstOverviewTab("notes");
    });
  }
  focusFirstElement([NOTES_ID]);
}

// Focuses the heading of the slot that holds a block in the layout.
function focusBlockSlot(block: BlockId) {
  const layout = useBlockLayoutStore.getState().layout;
  const slot = SLOT_IDS.find((candidate) => layout[candidate].includes(block));
  if (slot) focusFirstElement([slotHeadingId(slot)]);
}

export function useGameKeybinds() {
  const modifierKey = useAccessibilityState((state) => state.modifierKey);
  const keybinds = useAccessibilityState((state) => state.keybinds);
  const layoutActive = useIsBlockLayoutPage();

  useEffect(() => {
    function handleKeydown(event: KeyboardEvent) {
      const invertedKeybinds = Object.fromEntries(
        Object.entries(keybinds).map(([key, value]) => [value, key]),
      );
      if (modifierKey && invertedKeybinds[event.key]) {
        let isModifierKeyPressed = false;
        if (modifierKey === ModifierKeys.Alt && event.altKey) {
          isModifierKeyPressed = true;
        } else if (modifierKey === ModifierKeys.Control && event.ctrlKey) {
          isModifierKeyPressed = true;
        } else if (modifierKey === ModifierKeys.Meta && event.metaKey) {
          isModifierKeyPressed = true;
        }

        if (!isModifierKeyPressed) return false;

        const eventKey = invertedKeybinds[event.key];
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
            focusFirstElement([REFERENCE_ID]);
          }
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
