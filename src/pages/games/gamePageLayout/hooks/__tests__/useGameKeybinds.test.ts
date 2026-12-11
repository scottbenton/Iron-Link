import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";

import {
  ModifierKeys,
  useAccessibilityState,
} from "stores/accessibility.store";
import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import {
  GAME_TAB_ID,
  NOTES_ID,
  focusFirstElement,
  focusNotes,
  useGameKeybinds,
} from "../useGameKeybinds";

describe("focusFirstElement", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("focuses the first id in the page", () => {
    document.body.innerHTML = `
      <button id="second">Second</button>
    `;
    expect(focusFirstElement(["first", "second"])).toBe(true);
    expect(document.activeElement?.id).toBe("second");
  });

  it("skips elements inside a hidden panel", () => {
    document.body.innerHTML = `
      <div hidden><h2 id="first" tabindex="-1">First</h2></div>
      <button id="second">Second</button>
    `;
    focusFirstElement(["first", "second"]);
    expect(document.activeElement?.id).toBe("second");
  });

  it("does nothing when none of the ids is there", () => {
    expect(focusFirstElement(["missing"])).toBe(false);
  });
});

describe("focusNotes", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    useGamePageLayoutStore.getState().setSheetFirstTab("assets");
  });

  it("opens the sheet's Notes tab when the notes are in a hidden one", () => {
    document.body.innerHTML = `
      <div hidden><a id="${NOTES_ID}" href="#">Notes</a></div>
    `;
    focusNotes();
    expect(useGamePageLayoutStore.getState().sheetFirstTab).toBe("notes");
  });

  it("leaves the tab alone when the notes are in view", () => {
    document.body.innerHTML = `<a id="${NOTES_ID}" href="#">Notes</a>`;
    focusNotes();
    expect(document.activeElement?.id).toBe(NOTES_ID);
    expect(useGamePageLayoutStore.getState().sheetFirstTab).toBe("assets");
  });
});

describe("useGameKeybinds", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    useAccessibilityState.setState({ modifierKey: undefined, keybinds: {} });
  });

  it("matches an Option shortcut by its key's code", () => {
    useAccessibilityState.setState({
      modifierKey: ModifierKeys.Alt,
      keybinds: { "game-bar": "Digit1" },
    });
    document.body.innerHTML = `<button id="${GAME_TAB_ID}">Tabs</button>`;
    const { unmount } = renderHook(() => useGameKeybinds(), {
      wrapper: ({ children }) => createElement(MemoryRouter, null, children),
    });

    // Option+1 on macOS types "¡": the key changes, the code doesn't.
    const event = new KeyboardEvent("keydown", {
      key: "¡",
      code: "Digit1",
      altKey: true,
      cancelable: true,
    });
    window.dispatchEvent(event);
    expect(document.activeElement?.id).toBe(GAME_TAB_ID);
    expect(event.defaultPrevented).toBe(true);
    unmount();
  });
});
