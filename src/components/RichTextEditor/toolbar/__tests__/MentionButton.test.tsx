import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import Mention from "@tiptap/extension-mention";
import { Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Toolbar } from "ui/components/Toolbar";

import {
  ModifierKeys,
  useAccessibilityState,
} from "stores/accessibility.store";

import { TestWrapper } from "tests/TestWrapper";

import { FormattingControls } from "../FormattingControls";
import { MentionButton } from "../MentionButton";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

// jsdom lays nothing out; ProseMirror asks for rects when it scrolls.
const noRects = Object.assign([], {
  item: () => null,
}) as unknown as DOMRectList;
Range.prototype.getClientRects = () => noRects;
Range.prototype.getBoundingClientRect = () => new DOMRect();
Element.prototype.getClientRects = () => noRects;

let editor: Editor | undefined;
afterEach(() => {
  editor?.destroy();
  editor = undefined;
  useAccessibilityState.setState({ modifierKey: undefined, keybinds: {} });
});

function renderToolbar(content: string) {
  const onStart = vi.fn();
  editor = new Editor({
    extensions: [
      StarterKit,
      Mention.configure({
        suggestion: { items: () => [], render: () => ({ onStart }) },
      }),
    ],
    content,
  });
  const current = editor;
  act(() => {
    current.commands.focus("end");
  });
  render(
    <TestWrapper>
      <Toolbar aria-label="Formatting">
        <FormattingControls editor={current} />
        <MentionButton editor={current} />
      </Toolbar>
    </TestWrapper>,
  );
  return { editor: current, onStart };
}

describe("MentionButton", () => {
  it("opens mention suggestions at the caret, after a space", async () => {
    const { editor, onStart } = renderToolbar("<p>Ask</p>");
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Mention" }));
    });
    expect(editor.getText()).toBe("Ask @");
    // The suggestion plugin starts after it awaits its items.
    await waitFor(() =>
      expect(onStart).toHaveBeenCalledWith(
        expect.objectContaining({ query: "" }),
      ),
    );
  });

  it("needs no space at the start of a block", async () => {
    const { editor, onStart } = renderToolbar("<p></p>");
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Mention" }));
    });
    expect(editor.getText()).toBe("@");
    await waitFor(() => expect(onStart).toHaveBeenCalled());
  });
});

describe("toolbar shortcut hints", () => {
  it("give screen readers the keys the editor binds", () => {
    renderToolbar("<p>Text</p>");
    expect(screen.getByRole("button", { name: "Bold" })).toHaveAttribute(
      "aria-keyshortcuts",
      "Control+B",
    );
    expect(screen.getByRole("button", { name: "Mention" })).toHaveAttribute(
      "aria-keyshortcuts",
      "@",
    );
  });

  it("leave out keys a game shortcut also takes", () => {
    useAccessibilityState.setState({
      modifierKey: ModifierKeys.Control,
      keybinds: { "notes-section": "b" },
    });
    renderToolbar("<p>Text</p>");
    expect(screen.getByRole("button", { name: "Bold" })).not.toHaveAttribute(
      "aria-keyshortcuts",
    );
    expect(screen.getByRole("button", { name: "Italic" })).toHaveAttribute(
      "aria-keyshortcuts",
      "Control+I",
    );
  });
});
