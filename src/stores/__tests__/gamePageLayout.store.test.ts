import { describe, expect, it } from "vitest";

import { migrateGamePageLayout } from "../gamePageLayout.store";

// A device saved before the first-open Game Layout prompt existed is offered
// it only if it never left the default layout.
describe("migrateGamePageLayout from version 0", () => {
  it.each([
    ["notesFirst", false],
    ["sheetFirst", true],
  ] as const)("on %s marks the prompt shown: %s", (arrangement, shown) => {
    expect(
      migrateGamePageLayout({ arrangement, sheetWidth: 400 }, 0),
    ).toMatchObject({ arrangement, sheetWidth: 400, layoutPromptShown: shown });
  });
});
