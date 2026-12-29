import { act, fireEvent, render, screen } from "@testing-library/react";
import { Editor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";
import { useNotesStore } from "stores/notes.store";

import type { INote } from "services/notes.service";

import type { SuggestionListRef } from "../../suggestionMenu";
import SuggestionList, { type SuggestionListProps } from "../SuggestionList";
import { NoteMentionExtension } from "../extension";
import type { MentionSuggestion } from "../otherNoteOptions";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

// jsdom has no layout, so scrolling a row into view does nothing.
Element.prototype.scrollIntoView ??= () => {};
const noRects = Object.assign([], {
  item: () => null,
}) as unknown as DOMRectList;
Range.prototype.getClientRects = () => noRects;
Range.prototype.getBoundingClientRect = () => new DOMRect();
Element.prototype.getClientRects = () => noRects;

const ITEMS: MentionSuggestion[] = [
  { id: "e1", mentionLabel: "Ashfall", kind: "worldEntry", group: "Places" },
  { id: "e2", mentionLabel: "Brannoc", kind: "worldEntry", group: "People" },
  { id: "n1", mentionLabel: "Session one", kind: "note", group: "Notes" },
];

function setup(items = ITEMS) {
  const command = vi.fn();
  const ref = createRef<SuggestionListRef>();
  const dom = document.createElement("div");
  const props = {
    items,
    command,
    editor: { view: { dom } },
  } as unknown as SuggestionListProps;
  const view = render(<SuggestionList ref={ref} {...props} />);
  const press = (key: string) => {
    let handled = false;
    act(() => {
      handled = ref.current!.onKeyDown({
        event: new KeyboardEvent("keydown", { key }),
      } as Parameters<SuggestionListRef["onKeyDown"]>[0]);
    });
    return handled;
  };
  return { ...view, command, press, dom };
}

describe("SuggestionList", () => {
  it("lists every suggestion as an option under its group", () => {
    setup();
    const listbox = screen.getByRole("listbox", {
      name: "Mention suggestions",
    });
    for (const [group, name] of [
      ["Places", "Ashfall"],
      ["People", "Brannoc"],
      ["Notes", "Session one"],
    ]) {
      expect(
        screen
          .getByRole("group", { name: group })
          .contains(screen.getByRole("option", { name })),
      ).toBe(true);
    }
    expect(listbox).toContainElement(
      screen.getByRole("group", { name: "Notes" }),
    );
  });

  it("makes the editor the combobox, pointing at the highlighted option", () => {
    const { dom, press, unmount } = setup();
    const listbox = screen.getByRole("listbox");
    expect(dom).toHaveAttribute("aria-expanded", "true");
    expect(dom).toHaveAttribute("aria-autocomplete", "list");
    expect(dom).toHaveAttribute("aria-controls", listbox.id);
    const first = screen.getByRole("option", { name: "Ashfall" });
    expect(first).toHaveAttribute("aria-selected", "true");
    expect(dom).toHaveAttribute("aria-activedescendant", first.id);

    press("ArrowDown");
    const second = screen.getByRole("option", { name: "Brannoc" });
    expect(second).toHaveAttribute("aria-selected", "true");
    expect(first).toHaveAttribute("aria-selected", "false");
    expect(dom).toHaveAttribute("aria-activedescendant", second.id);

    unmount();
    for (const name of [
      "aria-expanded",
      "aria-autocomplete",
      "aria-controls",
      "aria-activedescendant",
    ]) {
      expect(dom).not.toHaveAttribute(name);
    }
  });

  it("says how many suggestions there are, or that nothing matches", () => {
    vi.useFakeTimers();
    try {
      const { unmount } = setup();
      act(() => vi.advanceTimersByTime(1000));
      expect(useAppState.getState().announcement).toBe("3 suggestions");
      unmount();

      const { container, dom, press, command } = setup([]);
      act(() => vi.advanceTimersByTime(1000));
      expect(useAppState.getState().announcement).toBe("No matches");
      expect(container).toBeEmptyDOMElement();
      expect(dom).not.toHaveAttribute("aria-expanded");
      expect(press("Enter")).toBe(true);
      expect(command).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("stores a world entry without its name, and a note with its title", () => {
    const { command } = setup();
    fireEvent.click(screen.getByRole("option", { name: "Brannoc" }));
    expect(command).toHaveBeenLastCalledWith({
      id: "e2",
      label: null,
      kind: "worldEntry",
    });
    fireEvent.click(screen.getByRole("option", { name: "Session one" }));
    expect(command).toHaveBeenLastCalledWith({
      id: "n1",
      label: "Session one",
      kind: "note",
    });
  });

  it("moves with the arrow keys, wrapping at either end, and picks with Enter", () => {
    const { command, press } = setup();
    expect(press("ArrowDown")).toBe(true);
    expect(press("Enter")).toBe(true);
    expect(command).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "e2" }),
    );

    press("ArrowDown");
    press("ArrowDown");
    press("Enter");
    expect(command).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "e1" }),
    );

    press("ArrowUp");
    press("Enter");
    expect(command).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "n1" }),
    );
  });

  it("leaves other keys to the editor", () => {
    const { press } = setup();
    expect(press("a")).toBe(false);
    expect(press("Escape")).toBe(false);
  });

  it("starts from the first suggestion again when the list changes", () => {
    const { command, press, rerender, dom } = setup();
    press("ArrowDown");
    const props = {
      items: [...ITEMS].reverse(),
      command,
      editor: { view: { dom } },
    } as unknown as SuggestionListProps;
    const ref = createRef<SuggestionListRef>();
    rerender(<SuggestionList ref={ref} {...props} />);
    act(() => {
      ref.current!.onKeyDown({
        event: new KeyboardEvent("keydown", { key: "Enter" }),
      } as Parameters<SuggestionListRef["onKeyDown"]>[0]);
    });
    expect(command).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "n1" }),
    );
  });
});

describe("mention suggestions in the editor", () => {
  const initialNotes = useNotesStore.getState().noteState.notes;
  let editor: Editor | undefined;

  afterEach(() => {
    editor?.destroy();
    editor = undefined;
    document.body.innerHTML = "";
    useNotesStore.setState((state) => {
      state.noteState.notes = initialNotes;
    });
  });

  function key(dom: HTMLElement, name: string) {
    act(() => {
      dom.dispatchEvent(
        new KeyboardEvent("keydown", { key: name, bubbles: true }),
      );
    });
  }

  it("lets Escape close the list until the query changes", async () => {
    useNotesStore.setState((state) => {
      state.noteState.notes = {
        n1: { id: "n1", title: "Session one" } as unknown as INote,
        n2: { id: "n2", title: "Session two" } as unknown as INote,
      };
    });
    editor = new Editor({
      extensions: [StarterKit, NoteMentionExtension],
      content: "<p></p>",
    });
    const current = editor;
    render(<EditorContent editor={current} />);
    const dom = current.view.dom as HTMLElement;

    act(() => {
      current.chain().focus().insertContent("@").run();
    });
    await screen.findByRole("listbox");
    expect(dom).toHaveAttribute("aria-expanded", "true");

    key(dom, "Escape");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(dom).not.toHaveAttribute("aria-expanded");
    expect(dom).not.toHaveAttribute("aria-activedescendant");

    // Typing on changes the query, which opens the list again.
    act(() => {
      current.commands.insertContent("S");
    });
    expect(
      await screen.findByRole("option", { name: "Session one" }),
    ).toBeInTheDocument();
    expect(dom).toHaveAttribute("aria-expanded", "true");

    // Closed again, Enter is the editor's: a new line, and no mention.
    key(dom, "Escape");
    key(dom, "Enter");
    expect(current.getJSON().content).toHaveLength(2);
    expect(JSON.stringify(current.getJSON())).not.toContain('"mention"');
  });
});
