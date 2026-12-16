import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Editor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EditingSheetContext } from "components/RichTextEditor/editingSheet/editingSheetContext";
import { EDITOR_TEXT_ATTRIBUTE } from "components/RichTextEditor/editorText";
import { ToolbarClearanceContext } from "components/RichTextEditor/toolbarClearance";

import { MobileNotesToolbar } from "../MobileNotesToolbar";

// jsdom lays nothing out; ProseMirror asks for rects when it scrolls.
const noRects = Object.assign([], {
  item: () => null,
}) as unknown as DOMRectList;
Range.prototype.getClientRects = () => noRects;
Range.prototype.getBoundingClientRect = () => new DOMRect();
Element.prototype.getClientRects = () => noRects;

// The bar measures this tall.
const BAR_HEIGHT = 41;
const BAR_LABEL = "Formatting";
const originalRect = HTMLElement.prototype.getBoundingClientRect;

let editor: Editor | undefined;

beforeEach(() => {
  vi.useFakeTimers();
  HTMLElement.prototype.getBoundingClientRect = function boundingRect() {
    if (this.querySelector(`[aria-label="${BAR_LABEL}"]`)) {
      return { width: 390, height: BAR_HEIGHT } as DOMRect;
    }
    return originalRect.call(this);
  };
});

afterEach(() => {
  editor?.destroy();
  editor = undefined;
  vi.useRealTimers();
  HTMLElement.prototype.getBoundingClientRect = originalRect;
});

interface PageProps {
  editor: Editor;
  setClearance: (clearance: number) => void;
  setEditing: (editing: boolean) => void;
  settled: number;
}

function Page(props: PageProps) {
  const { editor, setClearance, setEditing, settled } = props;
  return (
    <ToolbarClearanceContext.Provider value={setClearance}>
      <EditingSheetContext.Provider value={{ setEditing, settled }}>
        <button type="button">Elsewhere</button>
        {/* A menu the bar opened, portalled out of it. */}
        <div role="menu">
          <button type="button">Menu item</button>
        </div>
        <MobileNotesToolbar editor={editor} label={BAR_LABEL}>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            Bold
          </button>
        </MobileNotesToolbar>
        <div {...{ [EDITOR_TEXT_ATTRIBUTE]: "" }} tabIndex={-1}>
          <EditorContent editor={editor} />
        </div>
      </EditingSheetContext.Provider>
    </ToolbarClearanceContext.Provider>
  );
}

function renderToolbar() {
  editor = new Editor({ extensions: [StarterKit], content: "<p>Notes</p>" });
  const props = {
    editor,
    setClearance: vi.fn(),
    setEditing: vi.fn(),
    settled: 0,
  };
  const view = render(<Page {...props} />);
  const settle = (settled: number) =>
    view.rerender(<Page {...props} settled={settled} />);
  return { ...view, ...props, settle };
}

function textBox() {
  const box = editor!.view.dom.closest(`[${EDITOR_TEXT_ATTRIBUTE}]`);
  if (!(box instanceof HTMLElement)) throw new Error("no text box");
  return box;
}

function bar() {
  // By its text: hidden, the button has no accessible name.
  const element = screen
    .getByText("Bold")
    .closest(`[aria-label="${BAR_LABEL}"]`)?.parentElement;
  if (!(element instanceof HTMLElement)) throw new Error("no bar");
  return element;
}

function nextFrame() {
  act(() => {
    vi.advanceTimersToNextFrame();
  });
}

describe("MobileNotesToolbar", () => {
  it("shows while the editor has focus and hides a frame after it leaves", () => {
    const { editor } = renderToolbar();
    expect(bar()).not.toBeVisible();

    act(() => editor.view.dom.focus());
    // Showing is immediate, with no frame's wait.
    expect(bar()).toBeVisible();

    act(() => screen.getByRole("button", { name: "Elsewhere" }).focus());
    // Hiding waits a frame, in case focus is only moving into the bar.
    expect(bar()).toBeVisible();
    nextFrame();
    expect(bar()).not.toBeVisible();
  });

  it("puts itself and the keyboard away on Done, leaving focus on the note", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());

    const done = screen.getByRole("button", { name: "Done" });
    expect(bar()).toContainElement(done);
    act(() => done.click());
    expect(textBox()).toHaveFocus();
    expect(bar()).not.toBeVisible();
    nextFrame();
    expect(textBox()).toHaveFocus();
    expect(bar()).not.toBeVisible();
  });

  it("puts itself away on Done after a menu it opened had focus", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());
    const bold = screen.getByText("Bold");
    bold.setAttribute("aria-expanded", "true");
    act(() => screen.getByRole("button", { name: "Menu item" }).focus());
    nextFrame();

    act(() => screen.getByRole("button", { name: "Done" }).click());
    // The menu closes and hands focus back to the button that opened it.
    bold.setAttribute("aria-expanded", "false");
    act(() => bold.focus());
    nextFrame();
    expect(bar()).not.toBeVisible();
    expect(textBox()).toHaveFocus();

    // The editor itself brings it back.
    act(() => editor.view.dom.focus());
    expect(bar()).toBeVisible();
  });

  it("stays up while a menu it opened has focus", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());
    // The button that opened the menu says so.
    screen.getByText("Bold").setAttribute("aria-expanded", "true");
    act(() => screen.getByRole("button", { name: "Menu item" }).focus());
    nextFrame();
    expect(bar()).toBeVisible();
  });

  it("keeps a button press from taking focus out of the editor", async () => {
    // userEvent waits between steps on real timers.
    vi.useRealTimers();
    const user = userEvent.setup();
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());

    await user.click(screen.getByRole("button", { name: "Bold" }));
    expect(editor.view.dom).toHaveFocus();
    expect(editor.isActive("bold")).toBe(true);
  });

  it("reports its clearance only while it shows", () => {
    const { editor, setClearance, unmount } = renderToolbar();
    expect(setClearance).toHaveBeenLastCalledWith(0);

    act(() => editor.view.dom.focus());
    expect(setClearance).toHaveBeenLastCalledWith(BAR_HEIGHT);

    unmount();
    expect(setClearance).toHaveBeenLastCalledWith(0);
  });

  it("opens the sheet around it while it shows", () => {
    const { editor, setEditing, unmount } = renderToolbar();
    expect(setEditing).toHaveBeenLastCalledWith(false);

    act(() => editor.view.dom.focus());
    expect(setEditing).toHaveBeenLastCalledWith(true);

    act(() => screen.getByRole("button", { name: "Done" }).click());
    expect(setEditing).toHaveBeenLastCalledWith(false);

    act(() => editor.view.dom.focus());
    unmount();
    expect(setEditing).toHaveBeenLastCalledWith(false);
  });

  it("brings the caret into view each time the sheet settles", () => {
    const { editor, settle } = renderToolbar();
    const scrolls = vi.fn();
    editor.on("transaction", ({ transaction }) => {
      if (transaction.scrolledIntoView) scrolls();
    });
    act(() => editor.view.dom.focus());
    scrolls.mockClear();

    settle(1);
    expect(scrolls).toHaveBeenCalledTimes(1);
    settle(2);
    expect(scrolls).toHaveBeenCalledTimes(2);
  });
});
