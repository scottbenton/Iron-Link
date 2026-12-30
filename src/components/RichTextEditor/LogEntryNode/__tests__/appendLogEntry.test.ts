/**
 * Adding a log entry's card to the end of a note: the card a paste of a
 * copied roll makes, once per entry, with an empty line kept after it and
 * the writer's caret left alone.
 */
import { Editor, JSONContent } from "@tiptap/react";
import { afterEach, describe, expect, it } from "vitest";

import { defaultExtensions } from "../../rtcExtensions";
import { appendLogEntry } from "../appendLogEntry";

let editor: Editor | undefined;

function openNote(content: JSONContent[]) {
  editor = new Editor({
    extensions: defaultExtensions,
    content: { type: "doc", content },
  });
  return editor;
}

function paragraph(text: string): JSONContent {
  return { type: "paragraph", content: [{ type: "text", text }] };
}

const emptyLine: JSONContent = { type: "paragraph" };

function card(logId: string): JSONContent {
  return { type: "logEntryNode", attrs: { logId } };
}

afterEach(() => {
  editor?.destroy();
  editor = undefined;
});

describe("appendLogEntry", () => {
  it("adds the card after the note's last paragraph, with an empty line after it", () => {
    const note = openNote([paragraph("I face the storm.")]);

    expect(appendLogEntry(note, "roll-1").wasAlreadyInNote).toBeFalsy();
    expect(note.getJSON().content).toEqual([
      paragraph("I face the storm."),
      card("roll-1"),
      emptyLine,
    ]);
  });

  it("puts the card above an empty line that ends the note, so empty lines don't pile up", () => {
    const note = openNote([paragraph("Two rolls.")]);

    appendLogEntry(note, "roll-1");
    appendLogEntry(note, "roll-2");
    expect(note.getJSON().content).toEqual([
      paragraph("Two rolls."),
      card("roll-1"),
      card("roll-2"),
      emptyLine,
    ]);
  });

  it("leaves the caret where it was, so typing on keeps the card", () => {
    const note = openNote([paragraph("Before")]);
    note.commands.setTextSelection(3);

    appendLogEntry(note, "roll-1");
    expect(note.state.selection.from).toBe(3);
    expect(note.state.selection.empty).toBe(true);

    note.commands.insertContent("!");
    expect(note.getJSON().content).toEqual([
      paragraph("Be!fore"),
      card("roll-1"),
      emptyLine,
    ]);
  });

  it("keeps a writer at the end of the note typing below the new card", () => {
    const note = openNote([paragraph("I strike."), emptyLine]);
    note.commands.focus("end");

    appendLogEntry(note, "roll-1");
    note.commands.insertContent("It holds.");
    expect(note.getJSON().content).toEqual([
      paragraph("I strike."),
      card("roll-1"),
      paragraph("It holds."),
    ]);
  });

  it("adds no second card for an entry the note already holds", () => {
    const content = [card("roll-1"), paragraph("Pasted above.")];
    const note = openNote(content);

    expect(appendLogEntry(note, "roll-1").wasAlreadyInNote).toBe(true);
    expect(note.getJSON().content).toEqual(content);
  });
});
