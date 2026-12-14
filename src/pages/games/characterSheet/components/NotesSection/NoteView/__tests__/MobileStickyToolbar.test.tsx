import { act, render, screen } from "@testing-library/react";
import { Editor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TestWrapper } from "tests/TestWrapper";

import { MobileStickyNoteToolbar } from "../MobileStickyToolbar";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("ui/hooks/useIsMobile", () => ({ useIsMobile: () => true }));

let editor: Editor | undefined;

afterEach(() => {
  editor?.destroy();
  editor = undefined;
});

function renderToolbar(canEdit = true) {
  editor = new Editor({ extensions: [StarterKit], content: "<p>Notes</p>" });
  const current = editor;
  render(
    <TestWrapper>
      <MobileStickyNoteToolbar
        openNoteId="n1"
        editor={current}
        canEdit={canEdit}
      />
      <EditorContent editor={current} />
    </TestWrapper>,
  );
  return current;
}

describe("MobileStickyNoteToolbar", () => {
  it("offers the formatting row, with Done while the note is being edited", () => {
    const current = renderToolbar();
    expect(
      screen.getByRole("toolbar", { name: "Formatting" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Done" }),
    ).not.toBeInTheDocument();

    act(() => current.view.dom.focus());
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
  });

  it("isn't there for someone who can't edit the note", () => {
    const current = renderToolbar(false);
    act(() => current.view.dom.focus());
    expect(
      screen.queryByRole("toolbar", { name: "Formatting" }),
    ).not.toBeInTheDocument();
  });
});
