import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Editor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EDITOR_TEXT_ATTRIBUTE } from "components/RichTextEditor/editorText";
import { ToolbarClearanceContext } from "components/RichTextEditor/toolbarClearance";

import {
  EditingToolbarSlotContext,
  TEXT_EDITING_ATTRIBUTE,
  TEXT_EDITING_HEIGHT_PROPERTY,
} from "ui/layout";

import { MobileNotesToolbar } from "../MobileNotesToolbar";

// jsdom lays nothing out; ProseMirror asks for rects when it scrolls.
const noRects = Object.assign([], {
  item: () => null,
}) as unknown as DOMRectList;
Range.prototype.getClientRects = () => noRects;
Range.prototype.getBoundingClientRect = () => new DOMRect();
Element.prototype.getClientRects = () => noRects;

const BAR_HEIGHT = 57;
const WINDOW_HEIGHT = 844;

class FakeVisualViewport extends EventTarget {
  height = WINDOW_HEIGHT;
  offsetTop = 0;
  scale = 1;
}
let viewport: FakeVisualViewport;

// Reports what a test says is on screen.
let reportOnScreen: ((isIntersecting: boolean) => void) | undefined;
class FakeIntersectionObserver {
  constructor(callback: IntersectionObserverCallback) {
    reportOnScreen = (isIntersecting) =>
      callback(
        [{ isIntersecting } as IntersectionObserverEntry],
        this as unknown as IntersectionObserver,
      );
  }
  observe() {}
  disconnect() {
    reportOnScreen = undefined;
  }
}

// Reports the text box's width, 0 once it has no box.
let reportTextSize: ((width: number) => void) | undefined;
class FakeResizeObserver {
  constructor(private callback: ResizeObserverCallback) {}
  observe(target: Element) {
    if (!target.hasAttribute(EDITOR_TEXT_ATTRIBUTE)) return;
    reportTextSize = (width) =>
      this.callback(
        [
          {
            contentRect: new DOMRect(0, 0, width, width),
          } as ResizeObserverEntry,
        ],
        this as unknown as ResizeObserver,
      );
  }
  unobserve() {}
  disconnect() {
    reportTextSize = undefined;
  }
}

let editor: Editor | undefined;
const root = document.documentElement;

beforeEach(() => {
  vi.useFakeTimers();
  viewport = new FakeVisualViewport();
  vi.stubGlobal("visualViewport", viewport);
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(
    BAR_HEIGHT,
  );
});

afterEach(() => {
  editor?.destroy();
  editor = undefined;
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function renderToolbar(options: { pinned?: boolean } = {}) {
  editor = new Editor({ extensions: [StarterKit], content: "<p>Notes</p>" });
  const current = editor;
  const setClearance = vi.fn();
  const onNavigate = vi.fn();
  const slot = document.createElement("div");
  document.body.append(slot);
  const view = render(
    <EditingToolbarSlotContext.Provider value={slot}>
      <ToolbarClearanceContext.Provider value={setClearance}>
        <button type="button">Elsewhere</button>
        <nav>
          <button type="button" onClick={onNavigate}>
            Moves
          </button>
        </nav>
        {/* A menu the bar opened, portalled out of it. */}
        <div role="menu">
          <button type="button">Menu item</button>
        </div>
        <MobileNotesToolbar
          editor={current}
          label="Formatting"
          pinned={options.pinned}
        >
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
      </ToolbarClearanceContext.Provider>
    </EditingToolbarSlotContext.Provider>,
  );
  return { ...view, editor: current, setClearance, onNavigate, slot };
}

function textBox() {
  const box = editor!.view.dom.closest(`[${EDITOR_TEXT_ATTRIBUTE}]`);
  if (!(box instanceof HTMLElement)) throw new Error("no text box");
  return box;
}

// By its text: hidden, the button has no accessible name.
function bold() {
  return screen.getByText("Bold");
}

function nextFrame() {
  act(() => {
    vi.advanceTimersToNextFrame();
  });
}

function press(name: string) {
  act(() => screen.getByRole("button", { name }).click());
}

describe("MobileNotesToolbar", () => {
  it("shows while the editor has focus and hides a frame after it leaves", () => {
    const { editor } = renderToolbar();
    expect(bold()).not.toBeVisible();

    act(() => editor.view.dom.focus());
    // Showing is immediate, with no frame's wait.
    expect(bold()).toBeVisible();

    act(() => screen.getByRole("button", { name: "Elsewhere" }).focus());
    // Hiding waits a frame, in case focus is only moving into the bar.
    expect(bold()).toBeVisible();
    nextFrame();
    expect(bold()).not.toBeVisible();
  });

  it("puts itself and the keyboard away on Done, leaving focus on the note", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());

    press("Done");
    expect(textBox()).toHaveFocus();
    expect(bold()).not.toBeVisible();
    nextFrame();
    expect(textBox()).toHaveFocus();
    expect(bold()).not.toBeVisible();
  });

  it("puts itself away on Done after a menu it opened had focus", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());
    bold().setAttribute("aria-expanded", "true");
    act(() => screen.getByRole("button", { name: "Menu item" }).focus());
    nextFrame();

    press("Done");
    // The menu closes and hands focus back to the button that opened it.
    bold().setAttribute("aria-expanded", "false");
    act(() => bold().focus());
    nextFrame();
    expect(bold()).not.toBeVisible();
    expect(textBox()).toHaveFocus();

    // The editor itself brings it back.
    act(() => editor.view.dom.focus());
    expect(bold()).toBeVisible();
  });

  it("leaves the page's other menus alone once editing has ended", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());
    press("Done");
    nextFrame();

    // The bar opened no menu, so this one is the page's.
    const item = screen.getByRole("button", { name: "Menu item" });
    act(() => item.focus());
    nextFrame();
    expect(item).toHaveFocus();
  });

  it("ends editing when the note's section is hidden under it", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());
    act(() => reportTextSize?.(300));
    expect(root).toHaveAttribute(TEXT_EDITING_ATTRIBUTE);

    act(() => reportTextSize?.(0));
    expect(root).not.toHaveAttribute(TEXT_EDITING_ATTRIBUTE);
    expect(bold()).not.toBeVisible();
  });

  it("stays up while a menu it opened has focus", () => {
    const { editor } = renderToolbar();
    act(() => editor.view.dom.focus());
    // The button that opened the menu says so.
    bold().setAttribute("aria-expanded", "true");
    act(() => screen.getByRole("button", { name: "Menu item" }).focus());
    nextFrame();
    expect(bold()).toBeVisible();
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

  it("ends editing before the navigation acts on a tap", () => {
    const { editor, onNavigate } = renderToolbar();
    act(() => editor.view.dom.focus());
    onNavigate.mockImplementation(() => {
      expect(root).not.toHaveAttribute(TEXT_EDITING_ATTRIBUTE);
    });

    // A tap on a button moves no focus on iOS, and neither does click().
    press("Moves");
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(bold()).not.toBeVisible();
    expect(editor.view.dom).not.toHaveFocus();
  });

  describe("the page's layout", () => {
    it("switches while the note is edited, fitted above the keyboard", () => {
      const { editor } = renderToolbar();
      expect(root).not.toHaveAttribute(TEXT_EDITING_ATTRIBUTE);

      act(() => editor.view.dom.focus());
      expect(root).toHaveAttribute(TEXT_EDITING_ATTRIBUTE);

      viewport.height = 400;
      act(() => void viewport.dispatchEvent(new Event("resize")));
      expect(root.style.getPropertyValue(TEXT_EDITING_HEIGHT_PROPERTY)).toBe(
        "400px",
      );

      press("Done");
      expect(root).not.toHaveAttribute(TEXT_EDITING_ATTRIBUTE);
      expect(root.style.getPropertyValue(TEXT_EDITING_HEIGHT_PROPERTY)).toBe(
        "",
      );
    });

    it("holds the text in place as the bars around it move", () => {
      const { editor, container } = renderToolbar();
      container.style.overflowY = "auto";
      vi.spyOn(container, "scrollHeight", "get").mockReturnValue(2000);
      vi.spyOn(container, "clientHeight", "get").mockReturnValue(600);
      container.scrollTop = 500;
      // The layout alone would move the text 143px up the screen.
      vi.spyOn(textBox(), "getBoundingClientRect").mockImplementation(
        () =>
          new DOMRect(0, root.hasAttribute(TEXT_EDITING_ATTRIBUTE) ? 57 : 200),
      );

      act(() => editor.view.dom.focus());
      expect(container.scrollTop).toBe(357);
      press("Done");
      expect(container.scrollTop).toBe(500);
    });

    it("has the keyboard resize the page only while editing", () => {
      const meta = document.createElement("meta");
      meta.name = "viewport";
      meta.content = "width=device-width, initial-scale=1.0";
      document.head.append(meta);
      const { editor } = renderToolbar();

      act(() => editor.view.dom.focus());
      expect(meta.content).toBe(
        "width=device-width, initial-scale=1.0, interactive-widget=resizes-content",
      );
      press("Done");
      expect(meta.content).toBe("width=device-width, initial-scale=1.0");
      meta.remove();
    });

    it("goes back when the note closes mid-edit", () => {
      const { editor, unmount } = renderToolbar();
      act(() => editor.view.dom.focus());
      unmount();
      expect(root).not.toHaveAttribute(TEXT_EDITING_ATTRIBUTE);
    });

    it("undoes Safari's pan, but not a reader's pan of a zoomed page", () => {
      const { editor } = renderToolbar();
      act(() => editor.view.dom.focus());
      const scrollTo = vi.mocked(window.scrollTo);
      scrollTo.mockClear();

      viewport.offsetTop = 200;
      viewport.dispatchEvent(new Event("scroll"));
      expect(scrollTo).toHaveBeenCalledWith(0, 0);

      scrollTo.mockClear();
      viewport.scale = 2;
      viewport.dispatchEvent(new Event("scroll"));
      expect(scrollTo).not.toHaveBeenCalled();
    });
  });

  describe("pinned", () => {
    it("draws at the top of the shell, and otherwise where it is placed", () => {
      const first = renderToolbar();
      expect(first.container).toContainElement(bold());
      first.unmount();

      const { slot } = renderToolbar({ pinned: true });
      expect(slot).toContainElement(bold());
    });

    it("swaps its controls for a way back while the Notes are off screen", () => {
      const { editor } = renderToolbar({ pinned: true });
      act(() => editor.view.dom.focus());
      act(() => reportOnScreen?.(true));
      expect(
        screen.queryByRole("button", { name: "Back to Notes" }),
      ).not.toBeInTheDocument();

      act(() => reportOnScreen?.(false));
      expect(bold()).not.toBeVisible();
      expect(screen.getByRole("button", { name: "Done" })).toBeVisible();

      press("Back to Notes");
      expect(editor.view.dom).toHaveFocus();
      act(() => reportOnScreen?.(true));
      expect(bold()).toBeVisible();
    });

    it("keeps its place in the tab order", async () => {
      // userEvent waits between steps on real timers.
      vi.useRealTimers();
      const user = userEvent.setup();
      const { editor } = renderToolbar({ pinned: true });
      act(() => editor.view.dom.focus());

      await user.tab({ shift: true });
      expect(screen.getByRole("button", { name: "Done" })).toHaveFocus();
      await user.tab({ shift: true });
      expect(bold()).toHaveFocus();
      await user.tab({ shift: true });
      expect(screen.getByRole("button", { name: "Menu item" })).toHaveFocus();
      await act(() => new Promise(requestAnimationFrame));
      expect(bold()).not.toBeVisible();

      // Hidden, the bar is skipped on the way back.
      await user.tab();
      expect(editor.view.dom).toHaveFocus();
      await user.tab({ shift: true });
      await user.tab({ shift: true });
      expect(bold()).toHaveFocus();
      await user.tab();
      await user.tab();
      expect(editor.view.dom).toHaveFocus();
    });

    it("offers no way back once editing has ended", () => {
      const { editor } = renderToolbar({ pinned: true });
      act(() => editor.view.dom.focus());
      act(() => reportOnScreen?.(false));
      press("Done");
      expect(screen.queryByText("Back to Notes")).not.toBeInTheDocument();
    });
  });
});
