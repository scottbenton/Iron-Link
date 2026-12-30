import { act, fireEvent, render, screen, within } from "@testing-library/react";
import Collaboration from "@tiptap/extension-collaboration";
import { Editor, EditorContent } from "@tiptap/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";

import { defaultExtensions } from "../../rtcExtensions";
import { SlashCommandExtension } from "../extension";
import type { MoveChoice, NoteRollHandlers, NoteRolls } from "../noteRolls";
import type { RollCatalog } from "../rollCatalog";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("lib/audio.lib", () => ({}));

// jsdom has no layout, so scrolling a row into view does nothing.
Element.prototype.scrollIntoView ??= () => {};
const noRects = Object.assign([], {
  item: () => null,
}) as unknown as DOMRectList;
Range.prototype.getClientRects = () => noRects;
Range.prototype.getBoundingClientRect = () => new DOMRect();
Element.prototype.getClientRects = () => noRects;

const CATALOG: RollCatalog = {
  moves: [
    { id: "face", name: "Face Danger", path: ["Adventure Moves"] },
    { id: "harm", name: "Endure Harm", path: ["Suffer Moves"] },
  ],
  oracles: [
    { id: "action", name: "Action", path: ["Core Oracles"] },
    {
      id: "desert",
      name: "Atmosphere",
      path: ["Planet Oracles", "Desert World"],
    },
    { id: "ice", name: "Atmosphere", path: ["Planet Oracles", "Ice World"] },
    {
      id: "harm-table",
      name: "Endure Harm",
      path: ["Suffer Moves", "Endure Harm"],
    },
  ],
};

function choice(
  characterId: string,
  characterName: string,
  label: string,
  value: number,
): MoveChoice {
  const statId = label.toLowerCase();
  return {
    characterId,
    characterName,
    adds: 0,
    option: { id: statId, statId, label, rollLabel: statId, value },
  };
}

const rolls = {
  getCatalog: () => CATALOG,
  getMoveChoices: vi.fn<NoteRolls["getMoveChoices"]>(),
  rollMove: vi.fn<NoteRolls["rollMove"]>(),
  rollOracle: vi.fn<NoteRolls["rollOracle"]>(),
};

let editor: Editor;

beforeEach(() => {
  vi.clearAllMocks();
  rolls.getMoveChoices.mockReturnValue([
    choice("kai", "Kai", "Edge", 1),
    choice("kai", "Kai", "Iron", 3),
  ]);
  rolls.rollOracle.mockReturnValue(true);
});

afterEach(() => {
  act(() => editor.destroy());
  document.body.innerHTML = "";
});

function setup(options: { doc?: Y.Doc; secret?: boolean } = {}) {
  const { doc = new Y.Doc(), secret = false } = options;
  editor = new Editor({
    extensions: [
      ...defaultExtensions,
      Collaboration.configure({ document: doc }),
      SlashCommandExtension.configure({ getRolls: () => rolls, secret }),
    ],
  });
  render(<EditorContent editor={editor} />);
  return doc;
}

/** Types into the editor a character at a time, as a keyboard does. */
async function type(text: string) {
  for (const character of text) {
    await act(async () => {
      editor.view.dispatch(editor.state.tr.insertText(character));
    });
  }
}

async function press(key: string) {
  await act(async () => {
    editor.view.dom.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
    );
  });
}

/** The note as lines, a card as its roll's id in brackets. */
function getLines() {
  const lines: string[] = [];
  editor.state.doc.forEach((node) =>
    lines.push(
      node.type.name === "logEntryNode"
        ? `[${node.attrs.logId}]`
        : node.textContent,
    ),
  );
  return lines;
}

/** What the note draws as code. */
const getCode = () => editor.view.dom.querySelector("code")?.textContent;

async function save(handlers: NoteRollHandlers, logId = "roll-1") {
  await act(async () => handlers.onSaved(logId));
}

const optionNames = (container: HTMLElement) =>
  within(container)
    .getAllByRole("option")
    .map((option) => option.getAttribute("aria-label"));

describe("the slash menu", () => {
  it("lists moves and oracles apart, each named with its categories", async () => {
    setup();
    await type("/endure");
    expect(optionNames(screen.getByRole("group", { name: "Moves" }))).toEqual([
      "Endure Harm, Suffer Moves",
    ]);
    expect(optionNames(screen.getByRole("group", { name: "Oracles" }))).toEqual(
      ["Endure Harm, Suffer Moves, Endure Harm"],
    );
  });

  it("puts the section with the closest match first", async () => {
    setup();
    await type("/action");
    await press("Enter");
    expect(rolls.rollOracle).toHaveBeenCalledWith("action", expect.anything());
  });

  it("offers a move only to someone with a way to roll it", async () => {
    rolls.getMoveChoices.mockReturnValue([]);
    setup();
    await type("/");
    expect(screen.queryByRole("group", { name: "Moves" })).toBeNull();
    expect(screen.getByRole("group", { name: "Oracles" })).toBeInTheDocument();
  });

  it.each(["and/or", "a / b", "https://example.com/action", "/zzz"])(
    "leaves %s as text",
    async (text) => {
      setup();
      await type(text);
      expect(screen.queryByRole("listbox")).toBeNull();
      expect(getLines()).toEqual([text]);
    },
  );

  it("draws the command as code until Escape closes the menu, and leaves its text", async () => {
    setup();
    await type("/act");
    expect(getCode()).toBe("/act");
    await press("Escape");
    await type("ion");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(getCode()).toBeUndefined();
    expect(getLines()).toEqual(["/action"]);

    await type(" /act");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("stays closed when the caret moves to a slash already in the note", async () => {
    setup();
    await type("/action");
    await press("Escape");
    await act(async () => {
      editor.commands.setTextSelection(1);
      editor.commands.setTextSelection(8);
    });
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});

describe("rolling an oracle", () => {
  it("puts its card in place of the command once the roll is saved", async () => {
    setup();
    await type("/desert atm");
    await press("Enter");
    const [oracleId, handlers] = rolls.rollOracle.mock.calls[0];
    expect(oracleId).toBe("desert");
    expect(handlers.hidden).toBe(false);
    expect(getLines()).toEqual([""]);

    await save(handlers);
    expect(getLines()).toEqual(["[roll-1]", ""]);
    await type("Dust.");
    expect(getLines()).toEqual(["[roll-1]", "Dust."]);
  });

  it("puts its card between the text before and after the command", async () => {
    setup();
    await type("I look up. It rains.");
    await act(async () => {
      editor.commands.setTextSelection(11);
    });
    await type(" /action");
    fireEvent.click(
      screen.getByRole("option", { name: "Action, Core Oracles" }),
    );
    await save(rolls.rollOracle.mock.calls[0][1]);
    expect(getLines()).toEqual(["I look up.", "[roll-1]", " It rains."]);
  });

  it("finds its place after edits here and from the room", async () => {
    const doc = setup();
    const other = new Y.Doc();
    Y.applyUpdate(other, Y.encodeStateAsUpdate(doc));
    await type("/action");
    await press("Enter");
    await type("Next.");

    Y.applyUpdate(other, Y.encodeStateAsUpdate(doc));
    const theirs = new Y.XmlElement("paragraph");
    theirs.insert(0, [new Y.XmlText("Theirs.")]);
    other.getXmlFragment("default").insert(0, [theirs]);
    await act(async () =>
      Y.applyUpdate(doc, Y.encodeStateAsUpdate(other), "room"),
    );

    await save(rolls.rollOracle.mock.calls[0][1]);
    expect(getLines()).toEqual(["Theirs.", "[roll-1]", "Next."]);
  });

  it("goes after the line it was typed on in a list", async () => {
    setup();
    await act(async () => {
      editor.commands.toggleBulletList();
    });
    await type("/action");
    await press("Enter");
    await save(rolls.rollOracle.mock.calls[0][1]);
    const item = editor.state.doc.firstChild?.firstChild;
    expect(item?.childCount).toBe(2);
    expect(item?.lastChild?.type.name).toBe("logEntryNode");
  });

  it("keeps the command when the oracle can't be rolled", async () => {
    rolls.rollOracle.mockReturnValue(false);
    setup();
    await type("/action");
    await press("Enter");
    expect(getLines()).toEqual(["/action"]);
  });

  it("hides a roll made in a secret", async () => {
    setup({ secret: true });
    await type("/action");
    await press("Enter");
    expect(rolls.rollOracle.mock.calls[0][1].hidden).toBe(true);
  });
});

describe("rolling a move", () => {
  it("asks for the stat after the move, and rolls it", async () => {
    setup();
    await type("/face");
    await press("Enter");
    expect(getLines()).toEqual(["/Face Danger "]);
    const stats = screen.getByRole("group", { name: "Roll as Kai" });
    expect(within(stats).getAllByRole("option")).toHaveLength(2);

    await type("ir");
    await press("Enter");
    expect(rolls.rollMove).toHaveBeenCalledWith(
      "face",
      expect.objectContaining({
        characterId: "kai",
        option: expect.objectContaining({ statId: "iron" }),
      }),
      expect.anything(),
    );
    await save(rolls.rollMove.mock.calls[0][2]);
    expect(getLines()).toEqual(["[roll-1]", ""]);
  });

  it("goes straight to the stat when the move's name is typed out", async () => {
    setup();
    await type("/face_danger edge");
    await press("Enter");
    expect(rolls.rollMove.mock.calls[0][1].option.statId).toBe("edge");
  });

  it("lists each character's stats under their name, and narrows by either", async () => {
    rolls.getMoveChoices.mockReturnValue([
      choice("kai", "Kai", "Iron", 3),
      choice("ash", "Ash", "Iron", 1),
    ]);
    setup();
    await type("/face danger ");
    expect(screen.getAllByRole("group")).toHaveLength(2);
    await type("ash");
    await press("Enter");
    expect(rolls.rollMove.mock.calls[0][1].characterId).toBe("ash");
  });
});
