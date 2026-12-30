import { render, waitFor } from "@testing-library/react";
import type { Editor } from "@tiptap/react";
import { describe, expect, it, vi } from "vitest";

import { TestWrapper } from "tests/TestWrapper";

import { RtcRichTextEditor } from "../RtcRichTextEditor";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
// No live room: the editor works on its own until a room key loads.
vi.mock("../useRoomKey", () => ({ useRoomKey: () => null }));

describe("RtcRichTextEditor", () => {
  it("hands out the editor in use, and takes it back when it goes", async () => {
    const handedOut: { editor: Editor; destroyed: boolean }[] = [];
    const takenBack: Editor[] = [];
    const onEditor = vi.fn((editor: Editor) => {
      handedOut.push({ editor, destroyed: editor.isDestroyed });
      return () => takenBack.push(editor);
    });

    const { unmount } = render(
      <RtcRichTextEditor
        id="note"
        roomPrefix="notes-game-"
        roomKeySource={{ noteId: "note" }}
        initialValue={new Uint8Array()}
        Toolbar={() => null}
        onEditor={onEditor}
      />,
      { wrapper: TestWrapper },
    );

    await waitFor(() => expect(onEditor).toHaveBeenCalled());
    expect(handedOut.every(({ destroyed }) => !destroyed)).toBe(true);
    const inUse = handedOut.filter(({ editor }) => !takenBack.includes(editor));
    expect(inUse).toHaveLength(1);
    expect(inUse[0].editor.isDestroyed).toBe(false);

    unmount();
    expect(takenBack).toContain(inUse[0].editor);
  });
});
