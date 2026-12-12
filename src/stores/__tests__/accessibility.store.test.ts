import { describe, expect, it } from "vitest";

import { migrateAccessibilityState } from "../accessibility.store";

describe("migrateAccessibilityState", () => {
  it("reads shortcuts saved by their key as the code of that key", () => {
    expect(
      migrateAccessibilityState(
        {
          modifierKey: "Alt",
          keybinds: {
            "notes-section": "n",
            "game-bar": "1",
            "overview-section": "[",
            "reference-section": "Tab",
          },
        },
        0,
      ),
    ).toEqual({
      modifierKey: "Alt",
      keybinds: {
        "notes-section": "KeyN",
        "game-bar": "Digit1",
        "overview-section": "BracketLeft",
      },
    });
  });
});
