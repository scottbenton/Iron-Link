import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Editor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EDITOR_TEXT_ATTRIBUTE } from "components/RichTextEditor/editorText";
import { ToolbarClearanceContext } from "components/RichTextEditor/toolbarClearance";

import {
  KEYBOARD_INSET_PROBE_CLASS,
  KEYBOARD_INSET_SETTLE_MS,
} from "hooks/useKeyboardInset";

import { MobileNotesToolbar } from "../MobileNotesToolbar";

// jsdom lays nothing out; ProseMirror asks for rects when it scrolls.
const noRects = Object.assign([], {
  item: () => null,
}) as unknown as DOMRectList;
Range.prototype.getClientRects = () => noRects;
Range.prototype.getBoundingClientRect = () => new DOMRect();
Element.prototype.getClientRects = () => noRects;

// The bar measures this tall, and the probe the keyboard inset is read from
// fills an 844px window.
const BAR_HEIGHT = 57;
const WINDOW_HEIGHT = 844;
// Where the bar's top sits in the window, before any shift of its own.
let barTop = 0;
// The probe's height: the window's, unless the page is resized for the
// keyboard.
let layoutHeight = WINDOW_HEIGHT;
const originalRect = HTMLElement.prototype.getBoundingClientRect;

class FakeVisualViewport extends EventTarget {
  height = WINDOW_HEIGHT;
  offsetTop = 0;
  scale = 1;
}
let viewport: FakeVisualViewport;

let editor: Editor | undefined;

beforeEach(() => {
  vi.useFakeTimers();
  barTop = 0;
  layoutHeight = WINDOW_HEIGHT;
  viewport = new FakeVisualViewport();
  Object.defineProperty(window, "visualViewport", {
    configurable: true,
    value: viewport,
  });
  HTMLElement.prototype.getBoundingClientRect = function boundingRect() {
    if (this.classList.contains(KEYBOARD_INSET_PROBE_CLASS)) {
      return { width: 0, height: layoutHeight } as DOMRect;
    }
    if (this.querySelector(':scope > [role="toolbar"]')) {
      const shift = Number(
        /translateY\((\d+)px\)/.exec(this.style.transform)?.[1] ?? 0,
      );
      return { width: 390, height: BAR_HEIGHT, top: barTop + shift } as DOMRect;
    }
    return originalRect.call(this);
  };
});

afterEach(() => {
  editor?.destroy();
  editor = undefined;
  vi.useRealTimers();
  HTMLElement.prototype.getBoundingClientRect = originalRect;
  Object.defineProperty(window, "visualViewport", {
    configurable: true,
    value: undefined,
  });
});

function renderToolbar() {
  editor = new Editor({ extensions: [StarterKit], content: "<p>Notes</p>" });
  const current = editor;
  const setClearance = vi.fn();
  const view = render(
    <ToolbarClearanceContext.Provider value={setClearance}>
      <button type="button">Elsewhere</button>
      {/* A menu the bar opened, portalled out of it. */}
      <div role="menu">
        <button type="button">Menu item</button>
      </div>
      <MobileNotesToolbar editor={current} label="Formatting">
        <button
          type="button"
          onClick={() => current.chain().focus().toggleBold().run()}
        >
          Bold
        </button>
      </MobileNotesToolbar>
      <div {...{ [EDITOR_TEXT_ATTRIBUTE]: "" }} tabIndex={-1}>
        <EditorContent editor={current} />
      </div>
    </ToolbarClearanceContext.Provider>,
  );
  return { ...view, editor: current, setClearance };
}

function textBox() {
  const box = editor!.view.dom.closest(`[${EDITOR_TEXT_ATTRIBUTE}]`);
  if (!(box instanceof HTMLElement)) throw new Error("no text box");
  return box;
}

function bar() {
  const toolbar = screen.getByRole("toolbar", { name: "Formatting" });
  const element = toolbar.parentElement;
  if (!element) throw new Error("no bar");
  return element;
}

function isPinned() {
  return bar().hasAttribute("data-editing-toolbar-pinned");
}

function marksKeyboard() {
  return bar().hasAttribute("data-editing-toolbar-keyboard");
}

function nextFrame() {
  act(() => {
    vi.advanceTimersToNextFrame();
  });
}

function setViewport(height: number, offsetTop = 0) {
  viewport.height = height;
  viewport.offsetTop = offsetTop;
  viewport.dispatchEvent(new Event("resize"));
  nextFrame();
}

function settle() {
  act(() => {
    vi.advanceTimersByTime(KEYBOARD_INSET_SETTLE_MS);
  });
}

describe("MobileNotesToolbar", () => {
  it("sits in place above the text while the note is only read", () => {
    const { container } = renderToolbar();
    expect(container).toContainElement(bar());
    expect(screen.getByRole("button", { name: "Bold" })).toBeInTheDocument();
    expect(isPinned()).toBe(false);
    expect(
      screen.queryByRole("button", { name: "Done" }),
    ).not.toBeInTheDocument();
  });

  it("starts editing with the control pressed while reading", async () => {
    // userEvent waits between steps on real timers.
    vi.useRealTimers();
    const user = userEvent.setup();
    const { editor } = renderToolbar();

    await user.click(screen.getByRole("button", { name: "Bold" }));
    // Off a phone, Tiptap focuses the editor on the next frame.
    await waitFor(() => expect(editor.view.dom).toHaveFocus());
    expect(editor.isActive("bold")).toBe(true);
    expect(isPinned()).toBe(true);
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
  });

  it("pins while the editor has focus and lets go a frame after it leaves", () => {
    const { editor } = renderToolbar();

    act(() => editor.view.dom.focus());
    // Pinning is immediate, with no frame's wait.
    expect(isPinned()).toBe(true);

    act(() => screen.getByRole("button", { name: "Elsewhere" }).focus());
    // Letting go waits a frame, in case focus is only moving into the bar.
    expect(isPinned()).toBe(true);
    nextFrame();
    expect(isPinned()).toBe(false);
  });

  it("marks the keyboard only while it is up beside the pinned bar", () => {
    const { editor } = renderToolbar();
    setViewport(WINDOW_HEIGHT - 336);
    settle();
    // Read only: the keyboard belongs to something else.
    expect(marksKeyboard()).toBe(false);

    act(() => editor.view.dom.focus());
    expect(marksKeyboard()).toBe(true);

    // The keyboard closes while the note keeps focus, as Android's back
    // gesture does.
    setViewport(WINDOW_HEIGHT);
    settle();
    expect(isPinned()).toBe(true);
    expect(marksKeyboard()).toBe(false);

    // An address bar collapsing is not a keyboard.
    setViewport(WINDOW_HEIGHT - 60);
    settle();
    expect(marksKeyboard()).toBe(false);
  });

  it("marks the keyboard as it opens, with the page scrolled to its end", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());
    expect(marksKeyboard()).toBe(false);

    setViewport(WINDOW_HEIGHT - 336);
    expect(marksKeyboard()).toBe(true);

    // The visible area scrolled down to the bottom of the page.
    setViewport(WINDOW_HEIGHT - 336, 336);
    settle();
    expect(marksKeyboard()).toBe(true);
  });

  it("lets go of the top and the keyboard on Done, leaving focus on the note", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());

    const done = screen.getByRole("button", { name: "Done" });
    expect(bar()).toContainElement(done);
    act(() => done.click());
    expect(textBox()).toHaveFocus();
    expect(isPinned()).toBe(false);
    nextFrame();
    expect(textBox()).toHaveFocus();
    expect(isPinned()).toBe(false);
    expect(
      screen.queryByRole("button", { name: "Done" }),
    ).not.toBeInTheDocument();
  });

  it("lets go on Done after a menu it opened had focus", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());
    const bold = screen.getByRole("button", { name: "Bold" });
    bold.setAttribute("aria-expanded", "true");
    act(() => screen.getByRole("button", { name: "Menu item" }).focus());
    nextFrame();

    act(() => screen.getByRole("button", { name: "Done" }).click());
    // The menu closes and hands focus back to the button that opened it.
    bold.setAttribute("aria-expanded", "false");
    act(() => bold.focus());
    nextFrame();
    expect(isPinned()).toBe(false);
    expect(textBox()).toHaveFocus();

    // The editor itself pins it again.
    act(() => editor.view.dom.focus());
    expect(isPinned()).toBe(true);
  });

  it("pins again for a menu opened from it after Done", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());
    act(() => screen.getByRole("button", { name: "Done" }).click());
    nextFrame();
    expect(isPinned()).toBe(false);

    screen
      .getByRole("button", { name: "Bold" })
      .setAttribute("aria-expanded", "true");
    act(() => screen.getByRole("button", { name: "Menu item" }).focus());
    expect(isPinned()).toBe(true);
    expect(screen.getByRole("button", { name: "Menu item" })).toHaveFocus();
  });

  it("stays pinned while a menu it opened has focus", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());
    // The button that opened the menu says so.
    screen
      .getByRole("button", { name: "Bold" })
      .setAttribute("aria-expanded", "true");
    act(() => screen.getByRole("button", { name: "Menu item" }).focus());
    nextFrame();
    expect(isPinned()).toBe(true);
  });

  it("keeps a button press from taking focus out of the editor", async () => {
    vi.useRealTimers();
    const user = userEvent.setup();
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());

    await user.click(screen.getByRole("button", { name: "Bold" }));
    expect(editor.view.dom).toHaveFocus();
    expect(editor.isActive("bold")).toBe(true);
  });

  it("reports its height and the settled keyboard's cover only while pinned", () => {
    const { editor, setClearance, unmount } = renderToolbar();
    expect(setClearance).toHaveBeenLastCalledWith({ top: 0, bottom: 0 });

    act(() => editor.view.dom.focus());
    expect(setClearance).toHaveBeenLastCalledWith({
      top: BAR_HEIGHT,
      bottom: 0,
    });

    setViewport(WINDOW_HEIGHT - 200);
    setViewport(WINDOW_HEIGHT - 336);
    expect(setClearance).toHaveBeenLastCalledWith({
      top: BAR_HEIGHT,
      bottom: 0,
    });
    settle();
    expect(setClearance).toHaveBeenLastCalledWith({
      top: BAR_HEIGHT,
      bottom: 336,
    });
    const reported = setClearance.mock.calls.map(([value]) => value.bottom);
    expect(reported).not.toContain(200);

    unmount();
    expect(setClearance).toHaveBeenLastCalledWith({ top: 0, bottom: 0 });
  });

  it("marks the keyboard but reports no cover where the page is resized for it", () => {
    const { editor, setClearance } = renderToolbar();
    act(() => editor.view.dom.focus());

    layoutHeight = WINDOW_HEIGHT - 336;
    setViewport(WINDOW_HEIGHT - 336);
    settle();
    expect(marksKeyboard()).toBe(true);
    expect(setClearance).toHaveBeenLastCalledWith({
      top: BAR_HEIGHT,
      bottom: 0,
    });
  });

  it("follows the top of the visible area while pinned", () => {
    const { editor } = renderToolbar();
    barTop = 56;
    // The page scrolled up for the keyboard while the note is only read.
    setViewport(WINDOW_HEIGHT - 336, 300);
    expect(bar().style.transform).toBe("");

    act(() => editor.view.dom.focus());
    expect(bar().style.transform).toBe("translateY(244px)");

    // The page scrolls back down part of the way.
    setViewport(WINDOW_HEIGHT - 336, 100);
    expect(bar().style.transform).toBe("translateY(44px)");

    setViewport(WINDOW_HEIGHT - 336);
    expect(bar().style.transform).toBe("");

    setViewport(WINDOW_HEIGHT - 336, 300);
    act(() => screen.getByRole("button", { name: "Done" }).click());
    expect(bar().style.transform).toBe("");
  });

  it("follows the bar as its scroller moves it", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());
    setViewport(WINDOW_HEIGHT - 336, 300);
    expect(bar().style.transform).toBe("translateY(300px)");

    barTop = 120;
    act(() => {
      document.body.dispatchEvent(new Event("scroll"));
    });
    nextFrame();
    expect(bar().style.transform).toBe("translateY(180px)");
  });

  it("stays with the page while it is pinch zoomed", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());

    viewport.scale = 2;
    setViewport(WINDOW_HEIGHT / 2, 300);
    expect(bar().style.transform).toBe("");
  });
});
