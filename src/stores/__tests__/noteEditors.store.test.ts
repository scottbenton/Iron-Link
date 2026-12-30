import type { Editor } from "@tiptap/react";
import { beforeEach, describe, expect, it } from "vitest";

import { useNoteEditorsStore } from "../noteEditors.store";

const first = { id: "first" } as unknown as Editor;
const second = { id: "second" } as unknown as Editor;

beforeEach(() => {
  useNoteEditorsStore.setState({ editors: {} });
});

describe("useNoteEditorsStore", () => {
  it("holds each open note's editor by the note's id", () => {
    const { setEditor } = useNoteEditorsStore.getState();
    setEditor("journal", first);
    setEditor("shared", second);

    expect(useNoteEditorsStore.getState().editors).toEqual({
      journal: first,
      shared: second,
    });
  });

  it("clears a note's editor only if it is still that one", () => {
    const { setEditor, clearEditor } = useNoteEditorsStore.getState();
    setEditor("journal", first);
    // The note's editor was made again before the old one went.
    setEditor("journal", second);
    clearEditor("journal", first);
    expect(useNoteEditorsStore.getState().editors).toEqual({
      journal: second,
    });

    clearEditor("journal", second);
    expect(useNoteEditorsStore.getState().editors).toEqual({});
  });
});
