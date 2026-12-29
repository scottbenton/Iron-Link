import { Editor } from "@tiptap/react";
import { afterEach, describe, expect, it } from "vitest";

import { i18n } from "i18n/config";

import { defaultExtensions } from "../../rtcExtensions";
import {
  EmptyNoteTipExtension,
  type EmptyNoteTipStorage,
} from "../EmptyNoteTipExtension";
import { getEmptyNoteTips, pickEmptyNoteTip } from "../emptyNoteTips";

const t = i18n.t.bind(i18n);

describe("getEmptyNoteTips", () => {
  it("names keys only for a reader with a keyboard", () => {
    const touch = getEmptyNoteTips(t, {
      keyboard: false,
      rolls: false,
      secrets: false,
      slashCommands: false,
    });
    const keyboard = getEmptyNoteTips(t, {
      keyboard: true,
      rolls: false,
      secrets: false,
      slashCommands: false,
    });
    expect(touch).not.toContain("Press Tab in a list to indent an item.");
    expect(keyboard).toContain("Press Tab in a list to indent an item.");
  });

  it("suggests rolling, pasting rolls and making secrets where they apply", () => {
    const tips = getEmptyNoteTips(t, {
      keyboard: false,
      rolls: true,
      secrets: true,
      slashCommands: true,
    });
    expect(tips).toContain("Type / to roll a move or an oracle.");
    expect(tips).toContain("Copy a roll from the game log and paste it here.");
    expect(tips).toContain(
      "Select text and choose Make secret to hide it from players.",
    );
  });
});

describe("pickEmptyNoteTip", () => {
  it("gives a note the same tip every time, and spreads notes across tips", () => {
    const tips = ["a", "b", "c", "d"];
    expect(pickEmptyNoteTip("note-1", tips)).toBe(
      pickEmptyNoteTip("note-1", tips),
    );
    const picked = new Set(
      Array.from({ length: 40 }, (_, i) => pickEmptyNoteTip(`note-${i}`, tips)),
    );
    expect(picked.size).toBeGreaterThan(1);
  });
});

describe("EmptyNoteTipExtension", () => {
  let editor: Editor | undefined;
  afterEach(() => {
    editor?.destroy();
    editor = undefined;
  });

  function setup(options: { content?: string; editable?: boolean } = {}) {
    editor = new Editor({
      extensions: [...defaultExtensions, EmptyNoteTipExtension],
      content: options.content ?? "",
      editable: options.editable ?? true,
    });
    (editor.storage.emptyNoteTip as EmptyNoteTipStorage).tip = "A tip";
    editor.view.dispatch(editor.state.tr);
    return editor;
  }

  function shownTip(current: Editor) {
    return (
      current.view.dom
        .querySelector(".is-empty")
        ?.getAttribute("data-placeholder") ?? ""
    );
  }

  it("shows the tip in an empty note until it holds text", () => {
    const current = setup();
    expect(shownTip(current)).toBe("A tip");

    current.commands.insertContent("Hello");
    expect(shownTip(current)).toBe("");
  });

  it("shows no tip on the empty line of a note that holds text", () => {
    const current = setup({ content: "<p>Hello</p><p></p>" });
    current.commands.setTextSelection(current.state.doc.content.size - 1);
    expect(shownTip(current)).toBe("");
  });

  it("shows no tip to someone who can't edit the note", () => {
    expect(shownTip(setup({ editable: false }))).toBe("");
  });
});
