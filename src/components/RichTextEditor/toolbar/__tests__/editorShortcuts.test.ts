import { TextSelection } from "@tiptap/pm/state";
import { Editor } from "@tiptap/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ModifierKeys } from "stores/accessibility.store";

import { defaultExtensions } from "../../rtcExtensions";
import { SecretBlocksExtension } from "../../secrets/SecretBlocksExtension";
import {
  EDITOR_SHORTCUTS,
  type EditorShortcut,
  describeShortcut,
  isTakenByGameKeybind,
} from "../editorShortcuts";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const keyNames = { ctrl: "Ctrl", shift: "Shift", tab: "Tab" };

describe("describeShortcut", () => {
  it("names the modifier the binding listens for on each platform", () => {
    expect(describeShortcut("Mod-Shift-7", { apple: false, keyNames })).toEqual(
      { label: "Ctrl+Shift+7", aria: "Control+Shift+7" },
    );
    expect(describeShortcut("Mod-b", { apple: true, keyNames })).toEqual({
      label: "⌘B",
      aria: "Meta+B",
    });
    expect(describeShortcut("Mod-Shift-s", { apple: true, keyNames })).toEqual({
      label: "⇧⌘S",
      aria: "Shift+Meta+S",
    });
    expect(describeShortcut("Shift-Tab", { apple: false, keyNames })).toEqual({
      label: "Shift+Tab",
      aria: "Shift+Tab",
    });
  });
});

describe("isTakenByGameKeybind", () => {
  const keybinds = { "notes-section": "b" };

  it("is taken when a game shortcut uses the same modifier and key", () => {
    expect(
      isTakenByGameKeybind("Mod-b", {
        apple: false,
        modifierKey: ModifierKeys.Control,
        keybinds,
      }),
    ).toBe(true);
    // Shift turns the key into "B", which the game shortcut still matches.
    expect(
      isTakenByGameKeybind("Mod-Shift-b", {
        apple: true,
        modifierKey: ModifierKeys.Meta,
        keybinds,
      }),
    ).toBe(true);
  });

  it("is free under another modifier, another key or no modifier", () => {
    const free = [
      ["Mod-b", ModifierKeys.Alt],
      ["Mod-i", ModifierKeys.Control],
      ["Tab", ModifierKeys.Control],
    ] as const;
    for (const [binding, modifierKey] of free) {
      expect(
        isTakenByGameKeybind(binding, { apple: false, modifierKey, keybinds }),
      ).toBe(false);
    }
  });
});

// Presses each hinted binding in the Notes editor, so a hint never names keys
// the editor doesn't (or no longer) answers.
describe("the Notes editor's bindings", () => {
  let editor: Editor | undefined;
  afterEach(() => {
    editor?.destroy();
    editor = undefined;
  });

  function setup(content: string, from: number, to = from) {
    editor = new Editor({
      extensions: [
        ...defaultExtensions,
        SecretBlocksExtension.configure({ getController: () => null }),
      ],
      content,
    });
    editor.view.dispatch(
      editor.state.tr.setSelection(
        TextSelection.create(editor.state.doc, from, to),
      ),
    );
    return editor;
  }

  // jsdom's platform isn't Apple, so Mod is Ctrl.
  function press(current: Editor, shortcut: EditorShortcut) {
    const parts = EDITOR_SHORTCUTS[shortcut].split("-");
    current.view.dom.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: parts[parts.length - 1],
        ctrlKey: parts.includes("Mod"),
        shiftKey: parts.includes("Shift"),
        bubbles: true,
        cancelable: true,
      }),
    );
  }

  it.each([
    ["bold", "bold"],
    ["italic", "italic"],
    ["strike", "strike"],
    ["bullet-list", "bulletList"],
    ["ordered-list", "orderedList"],
    ["blockquote", "blockquote"],
  ] as const)("%s toggles %s", (shortcut, active) => {
    const current = setup("<p>Text</p>", 1, 5);
    press(current, shortcut);
    expect(current.isActive(active)).toBe(true);
  });

  it("indents and outdents a list item", () => {
    const list = "<ul><li><p>First</p></li><li><p>Second</p></li></ul>";
    const current = setup(list, 13);
    press(current, "indent");
    expect(current.getHTML()).toBe(
      "<ul><li><p>First</p><ul><li><p>Second</p></li></ul></li></ul>",
    );
    press(current, "outdent");
    expect(current.getHTML()).toBe(list);
  });
});
