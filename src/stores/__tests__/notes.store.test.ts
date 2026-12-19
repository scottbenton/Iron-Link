import { beforeEach, describe, expect, it, vi } from "vitest";

import { useNotesStore } from "../notes.store";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

describe("moveTab", () => {
  beforeEach(() => {
    useNotesStore.setState({ noteTabOrder: ["a", "b", "c", "d"] });
  });

  it("puts the tab at the index, shifting the others", () => {
    useNotesStore.getState().moveTab("a", 2);
    expect(useNotesStore.getState().noteTabOrder).toEqual(["b", "c", "a", "d"]);
    useNotesStore.getState().moveTab("d", 0);
    expect(useNotesStore.getState().noteTabOrder).toEqual(["d", "b", "c", "a"]);
  });

  it("keeps the index inside the strip and ignores a tab that isn't open", () => {
    useNotesStore.getState().moveTab("b", 10);
    expect(useNotesStore.getState().noteTabOrder).toEqual(["a", "c", "d", "b"]);
    useNotesStore.getState().moveTab("missing", 0);
    expect(useNotesStore.getState().noteTabOrder).toEqual(["a", "c", "d", "b"]);
  });
});
