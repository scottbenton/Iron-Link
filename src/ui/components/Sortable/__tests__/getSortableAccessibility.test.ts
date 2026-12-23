import type { Active, Over } from "@dnd-kit/core";
import type { TFunction } from "i18next";
import { describe, expect, it } from "vitest";

import {
  getSortableAccessibility,
  getSortableMoveAnnouncement,
} from "../getSortableAccessibility";

// Fills in the default text the way i18next does.
const t = ((
  _key: string,
  defaultValue: string,
  options?: Record<string, unknown>,
) =>
  defaultValue.replace(/\{\{(\w+)\}\}/g, (_, name) =>
    String(options?.[name]),
  )) as unknown as TFunction;

const titles: Record<string, string> = {
  "0b8c3a52-uuid": "Session one",
  "7f1e9d04-uuid": "Session two",
  "c2d4e6f8-uuid": "Session three",
};
const ids = Object.keys(titles);
const { announcements, screenReaderInstructions } = getSortableAccessibility(
  t,
  ids,
  (id) => titles[id],
);
const active = { id: ids[0] } as Active;
const over = { id: ids[2] } as Over;

describe("getSortableAccessibility", () => {
  it("names the item by name and position, never by id", () => {
    expect(announcements.onDragStart({ active })).toBe(
      "Picked up Session one, at position 1 of 3.",
    );
    expect(announcements.onDragOver({ active, over })).toBe(
      "Session one is at position 3 of 3.",
    );
    expect(announcements.onDragEnd({ active, over })).toBe(
      "Session one moved to position 3 of 3.",
    );
    expect(announcements.onDragCancel({ active, over: null })).toBe(
      "Moving Session one canceled.",
    );
  });

  it("says a drop outside the list was canceled", () => {
    expect(announcements.onDragEnd({ active, over: null })).toBe(
      "Moving Session one canceled.",
    );
  });

  it("tells keyboard users about the Move menu and the keyboard drag", () => {
    expect(screenReaderInstructions.draggable).toMatch(/enter.*menu.*space/i);
  });
});

describe("getSortableMoveAnnouncement", () => {
  it("gives the new name of an item named by its place", () => {
    expect(
      getSortableMoveAnnouncement(t, {
        id: "rule-a",
        fromIndex: 0,
        toIndex: 2,
        count: 3,
        getName: (_id, index) => `Rule ${index + 1}`,
      }),
    ).toBe("Rule 1 moved to position 3 of 3, and is now Rule 3.");
  });
});
