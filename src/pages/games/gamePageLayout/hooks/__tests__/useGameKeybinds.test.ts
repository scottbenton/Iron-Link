import { afterEach, describe, expect, it } from "vitest";

import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { NOTES_ID, focusFirstElement, focusNotes } from "../useGameKeybinds";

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
