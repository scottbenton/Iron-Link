import { useEffect } from "react";
import { flushSync } from "react-dom";

import {
  ModifierKeys,
  useAccessibilityState,
} from "stores/accessibility.store";
import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

export const GAME_TAB_ID = "game-tabs";
// The headings of the character (or game overview) and reference columns,
// from 600px. Phones show one section at a time and keep neither.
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
// first.
export function focusNotes() {
  if (focusFirstElement([NOTES_ID])) return;
  if (!document.getElementById(NOTES_ID)) return;
  flushSync(() => {
    const layout = useGamePageLayoutStore.getState();
    layout.setSheetFirstTab("notes");
    layout.setSheetFirstOverviewTab("notes");
  });
  focusFirstElement([NOTES_ID]);
}

export function useGameKeybinds() {
  const modifierKey = useAccessibilityState((state) => state.modifierKey);
  const keybinds = useAccessibilityState((state) => state.keybinds);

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
          focusFirstElement([OVERVIEW_ID]);
        } else if (eventKey === "notes-section") {
          focusNotes();
        } else if (eventKey === "reference-section") {
          focusFirstElement([REFERENCE_ID]);
        }
      }
    }
    if (modifierKey) {
      window.addEventListener("keydown", handleKeydown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeydown);
    };
  }, [keybinds, modifierKey]);
}
