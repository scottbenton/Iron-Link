import { Editor } from "@tiptap/core";
import Collaboration from "@tiptap/extension-collaboration";
import Image from "@tiptap/extension-image";
import { NodeSelection } from "@tiptap/pm/state";
import StarterKit from "@tiptap/starter-kit";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";

import { SecretBlocksExtension } from "../SecretBlocksExtension";
import {
  GUIDE_IMAGES_PASTED_EVENT,
  GuideImagePasteGuard,
  GuideImagesPastedDetail,
} from "../guideImagePasteGuard";
import { toGuideImageSrc } from "../guideImages";
import {
  SecretsController,
  SecretsControllerOptions,
} from "../secretsController";
import {
  addSecretBlock,
  getSecretBlocks,
  getSecretsMentions,
  getSecretsText,
} from "../secretsDocument";

vi.mock("services/richTextSecrets.service", () => ({
  RichTextSecretsService: { getImageUrl: vi.fn() },
}));

// jsdom lays nothing out; ProseMirror asks for rects when it scrolls.
const noRects = Object.assign([], {
  item: () => null,
}) as unknown as DOMRectList;
Range.prototype.getClientRects = () => noRects;
Range.prototype.getBoundingClientRect = () => new DOMRect();
Element.prototype.getClientRects = () => noRects;
globalThis.ClipboardEvent ??=
  class extends Event {} as unknown as typeof ClipboardEvent;

const cleanup: (() => void)[] = [];
afterEach(() => {
  cleanup.splice(0).forEach((fn) => fn());
});

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

let nextId = 0;

// A Guide's shared editor with secrets, and a player's copy of the same note
// in one live room. The player's editor has no secrets extension.
async function setup(
  options: {
    readOnly?: boolean;
    images?: SecretsControllerOptions["images"];
    announce?: SecretsControllerOptions["announce"];
    // Claims pasted secret images and resolves the srcs of public copies.
    publish?: (srcs: string[]) => Promise<string[]>;
  } = {},
) {
  const guideDoc = new Y.Doc();
  const playerDoc = new Y.Doc();
  guideDoc.on("update", (update: Uint8Array, origin: unknown) => {
    if (origin !== "remote") Y.applyUpdate(playerDoc, update, "remote");
  });
  playerDoc.on("update", (update: Uint8Array, origin: unknown) => {
    if (origin !== "remote") Y.applyUpdate(guideDoc, update, "remote");
  });
  const companion = new Y.Doc();
  const extensions = [StarterKit.configure({ history: false }), Image];
  const controller = new SecretsController({
    companion,
    userId: "guide",
    blockExtensions: extensions,
    createId: () => `block-${++nextId}`,
    readOnly: options.readOnly,
    images: options.images,
    label: "Secret text",
    announce: options.announce,
  });
  const onGuideImagesPasted = vi.fn((event: Event) => {
    const { srcs, place } = (event as CustomEvent<GuideImagesPastedDetail>)
      .detail;
    if (!options.publish) return;
    event.preventDefault();
    options.publish(srcs).then(place);
  });
  const element = document.createElement("div");
  document.body.appendChild(element);
  const shared = new Editor({
    element,
    extensions: [
      ...extensions,
      GuideImagePasteGuard,
      Collaboration.configure({ document: guideDoc }),
      SecretBlocksExtension.configure({
        getController: () => controller,
      }),
    ],
  });
  shared.view.dom.addEventListener(
    GUIDE_IMAGES_PASTED_EVENT,
    onGuideImagesPasted,
  );
  const player = new Editor({
    element: document.createElement("div"),
    extensions: [
      ...extensions,
      Collaboration.configure({ document: playerDoc }),
    ],
  });
  cleanup.push(() => {
    controller.destroy();
    shared.destroy();
    player.destroy();
    element.remove();
  });
  shared.commands.setContent("<p>One</p><p>Two</p><p>Three</p>");
  // The controller works with the @tiptap/react editor type, which is the
  // core editor plus React's renderer.
  controller.attachShared(shared as never);
  await flush();
  return {
    guideDoc,
    playerDoc,
    companion,
    controller,
    shared,
    player,
    onGuideImagesPasted,
  };
}

// The top-level children of the Guide's editor, with blocks by id.
function readingOrder(shared: Editor) {
  return Array.from(shared.view.dom.children).map((child) =>
    child instanceof HTMLElement && child.dataset.secretBlockId
      ? `[${child.dataset.secretBlockId}]`
      : (child.textContent ?? ""),
  );
}

function caretAtEndOf(shared: Editor, index: number) {
  let pos = 0;
  for (let i = 0; i <= index; i++) pos += shared.state.doc.child(i).nodeSize;
  shared.commands.setTextSelection(pos - 1);
}

describe("SecretsController", () => {
  it("inserts a block after the caret's top-level node", async () => {
    const { controller, shared } = await setup();
    caretAtEndOf(shared, 0);
    const id = controller.insertSecret();
    await flush();
    expect(readingOrder(shared)).toEqual(["One", `[${id}]`, "Two", "Three"]);
  });

  it("never sends a secret's text or its existence to players", async () => {
    const { controller, shared, player, playerDoc, companion } = await setup();
    caretAtEndOf(shared, 1);
    const id = controller.insertSecret()!;
    await flush();
    controller.getBlock(id)!.editor.commands.insertContent("the duke is a spy");
    await flush();

    expect(getSecretsText(companion)).toBe("the duke is a spy");
    const playerBytes = new TextDecoder().decode(
      Y.encodeStateAsUpdate(playerDoc),
    );
    expect(playerBytes).not.toContain("duke");
    expect(playerBytes).not.toContain(id);
    expect(player.getHTML()).toBe("<p>One</p><p>Two</p><p>Three</p>");
  });

  it("orders blocks at one boundary by when they were made", async () => {
    const { controller, shared } = await setup();
    caretAtEndOf(shared, 0);
    const first = controller.insertSecret();
    shared.commands.focus();
    caretAtEndOf(shared, 0);
    const second = controller.insertSecret();
    await flush();
    expect(readingOrder(shared)).toEqual([
      "One",
      `[${first}]`,
      `[${second}]`,
      "Two",
      "Three",
    ]);
  });

  it("marks a deleted block and brings it back on undo", async () => {
    const { controller, shared, companion } = await setup();
    caretAtEndOf(shared, 0);
    const id = controller.insertSecret()!;
    await flush();
    controller.getBlock(id)!.editor.commands.insertContent("kept");
    await flush();

    controller.deleteBlock(id);
    await flush();
    expect(readingOrder(shared)).toEqual(["One", "Two", "Three"]);
    expect(getSecretBlocks(companion).get(id)?.get("deletedAt")).toEqual(
      expect.any(Number),
    );

    expect(controller.undo.undo()).toBe(true);
    await flush();
    expect(readingOrder(shared)).toEqual(["One", `[${id}]`, "Two", "Three"]);
    expect(getSecretsText(companion)).toBe("kept");
  });

  it("undoes whichever document took the last change", async () => {
    const { controller, shared } = await setup();
    caretAtEndOf(shared, 0);
    const id = controller.insertSecret()!;
    await flush();
    // A pause, so the next change is its own undo step.
    controller.undo.undo();
    controller.undo.redo();
    await flush();
    shared.commands.focus();
    caretAtEndOf(shared, 2);
    shared.commands.insertContent(" more");
    await flush();
    expect(shared.getText()).toContain("Three more");

    // The note's edit was last, so it goes first, then the block.
    controller.undo.undo();
    await flush();
    expect(shared.getText()).not.toContain("more");
    expect(readingOrder(shared)).toContain(`[${id}]`);
    controller.undo.undo();
    await flush();
    expect(readingOrder(shared)).not.toContain(`[${id}]`);

    // And redo puts them back in the same order.
    controller.undo.redo();
    await flush();
    expect(readingOrder(shared)).toContain(`[${id}]`);
    expect(shared.getText()).not.toContain("more");
    controller.undo.redo();
    await flush();
    expect(shared.getText()).toContain("Three more");
  });

  it("moves selected text into a block", async () => {
    const { controller, shared, playerDoc, companion } = await setup();
    // Select "Two".
    const start = shared.state.doc.child(0).nodeSize + 1;
    shared.commands.setTextSelection({ from: start, to: start + 3 });
    const id = controller.makeSecret();
    await flush();
    expect(id).not.toBeNull();
    expect(getSecretsText(companion)).toBe("Two");
    expect(shared.getText()).not.toContain("Two");
    // Deleted text is collected, so later loads of the note don't hold it.
    expect(
      new TextDecoder().decode(Y.encodeStateAsUpdate(playerDoc)),
    ).not.toContain("Two");
  });

  it("follows a block when the note around it changes", async () => {
    const { controller, shared, player } = await setup();
    caretAtEndOf(shared, 1);
    const id = controller.insertSecret();
    await flush();
    // A player deletes the paragraph below the block and adds one at the top.
    let pos = 0;
    for (let i = 0; i < 2; i++) pos += player.state.doc.child(i).nodeSize;
    player.commands.deleteRange({
      from: pos,
      to: pos + player.state.doc.child(2).nodeSize,
    });
    player.commands.insertContentAt(0, "<p>Zero</p>");
    await flush();
    expect(readingOrder(shared)).toEqual(["Zero", "One", "Two", `[${id}]`]);
  });

  it("adds a paragraph to leave a block at either end of the note", async () => {
    const { controller, shared, companion, guideDoc } = await setup();
    const fragment = guideDoc.getXmlFragment("default");
    addSecretBlock(companion, {
      id: "first",
      shared: fragment,
      index: 0,
      createdBy: "guide",
    });
    addSecretBlock(companion, {
      id: "last",
      shared: fragment,
      index: 3,
      createdBy: "guide",
    });
    await flush();
    expect(readingOrder(shared)).toEqual([
      "[first]",
      "One",
      "Two",
      "Three",
      "[last]",
    ]);

    const press = (id: string, key: string) =>
      controller
        .getBlock(id)!
        .editor.view.someProp("handleKeyDown", (f) =>
          f(
            controller.getBlock(id)!.editor.view,
            new KeyboardEvent("keydown", { key }),
          ),
        );
    expect(press("first", "ArrowLeft")).toBe(true);
    shared.commands.insertContent("Before");
    expect(press("last", "ArrowRight")).toBe(true);
    shared.commands.insertContent("After");
    await flush();
    await flush();
    expect(readingOrder(shared)).toEqual([
      "Before",
      "[first]",
      "One",
      "Two",
      "Three",
      "[last]",
      "After",
    ]);
  });

  it("removes that paragraph if it is left with nothing typed", async () => {
    const { controller, shared, companion, guideDoc } = await setup();
    const fragment = guideDoc.getXmlFragment("default");
    addSecretBlock(companion, {
      id: "first",
      shared: fragment,
      index: 0,
      createdBy: "guide",
    });
    addSecretBlock(companion, {
      id: "last",
      shared: fragment,
      index: 3,
      createdBy: "guide",
    });
    await flush();
    const original = ["[first]", "One", "Two", "Three", "[last]"];
    const press = (id: string, key: string) =>
      controller
        .getBlock(id)!
        .editor.view.someProp("handleKeyDown", (f) =>
          f(
            controller.getBlock(id)!.editor.view,
            new KeyboardEvent("keydown", { key }),
          ),
        );

    expect(press("first", "ArrowLeft")).toBe(true);
    await flush();
    expect(readingOrder(shared)).toEqual(["", ...original]);
    // Back into the block.
    controller.setActiveBlock("first");
    await flush();
    expect(readingOrder(shared)).toEqual(original);

    expect(press("last", "ArrowRight")).toBe(true);
    await flush();
    expect(readingOrder(shared)).toEqual([...original, ""]);
    // Elsewhere in the note.
    caretAtEndOf(shared, 1);
    await flush();
    await flush();
    expect(readingOrder(shared)).toEqual(original);
  });

  it("starts a line when the margin past an edge block is clicked", async () => {
    const { controller, shared, companion, guideDoc } = await setup();
    const fragment = guideDoc.getXmlFragment("default");
    addSecretBlock(companion, {
      id: "first",
      shared: fragment,
      index: 0,
      createdBy: "guide",
    });
    addSecretBlock(companion, {
      id: "last",
      shared: fragment,
      index: 3,
      createdBy: "guide",
    });
    await flush();
    const rect = (top: number) => () => new DOMRect(0, top, 100, 50);
    controller.getBlock("first")!.dom.getBoundingClientRect = rect(100);
    controller.getBlock("last")!.dom.getBoundingClientRect = rect(400);
    const click = (clientY: number) =>
      shared.view.dom.dispatchEvent(
        new MouseEvent("mousedown", { bubbles: true, button: 0, clientY }),
      );

    click(500);
    shared.commands.insertContent("After");
    await flush();
    await flush();
    expect(readingOrder(shared)).toEqual([
      "[first]",
      "One",
      "Two",
      "Three",
      "[last]",
      "After",
    ]);

    click(50);
    shared.commands.insertContent("Before");
    await flush();
    await flush();
    expect(readingOrder(shared)).toEqual([
      "Before",
      "[first]",
      "One",
      "Two",
      "Three",
      "[last]",
      "After",
    ]);
  });

  it("enters a block below when the caret sits just past the node above", async () => {
    const { controller, shared, companion, guideDoc } = await setup();
    addSecretBlock(companion, {
      id: "middle",
      shared: guideDoc.getXmlFragment("default"),
      index: 1,
      createdBy: "guide",
    });
    await flush();
    shared.view.focus();
    // Where Firefox can leave the caret after Down onto a line's end:
    // between the paragraph and the block.
    document.getSelection()!.collapse(shared.view.dom, 1);
    expect(controller.enterFromShared("down")).toBe(true);
    expect(controller.getSnapshot().activeBlockId).toBe("middle");
  });

  it("steps between a block and an image beside it", async () => {
    const { controller, shared, companion, guideDoc } = await setup();
    shared.commands.setContent('<p>One</p><img src="a.png"><p>Three</p>');
    addSecretBlock(companion, {
      id: "after-image",
      shared: guideDoc.getXmlFragment("default"),
      index: 2,
      createdBy: "guide",
    });
    await flush();
    const imagePos = shared.state.doc.child(0).nodeSize;
    shared.view.focus();
    shared.view.dispatch(
      shared.state.tr.setSelection(
        NodeSelection.create(shared.state.doc, imagePos),
      ),
    );
    expect(controller.enterFromShared("down")).toBe(true);
    expect(controller.getSnapshot().activeBlockId).toBe("after-image");
    // The image is let go, so it isn't left outlined.
    expect(shared.state.selection).not.toBeInstanceOf(NodeSelection);

    const block = controller.getBlock("after-image")!.editor;
    const handled = block.view.someProp("handleKeyDown", (f) =>
      f(block.view, new KeyboardEvent("keydown", { key: "ArrowUp" })),
    );
    expect(handled).toBe(true);
    // The image is selected, not skipped for the text above it.
    const { selection } = shared.state;
    expect(selection).toBeInstanceOf(NodeSelection);
    expect(selection.from).toBe(imagePos);
  });

  it("lists what the blocks mention", async () => {
    const { companion } = await setup();
    companion.transact(() => {
      const meta = new Y.Map();
      meta.set("createdAt", 1);
      getSecretBlocks(companion).set("b", meta);
      const paragraph = new Y.XmlElement("paragraph");
      const note = new Y.XmlElement("mention");
      note.setAttribute("id", "note-1");
      note.setAttribute("kind", "note");
      const entry = new Y.XmlElement("mention");
      entry.setAttribute("id", "entry-1");
      entry.setAttribute("kind", "worldEntry");
      paragraph.insert(0, [note, entry]);
      companion.getXmlFragment("b").insert(0, [paragraph]);
    });
    expect(getSecretsMentions(companion)).toEqual({
      mentioned_note_ids: ["note-1"],
      mentioned_entry_ids: ["entry-1"],
    });
  });

  it("shows a Guide who can't edit the note its secrets and changes nothing", async () => {
    const { controller, shared, player, guideDoc, companion } = await setup({
      readOnly: true,
    });
    addSecretBlock(companion, {
      id: "kept",
      shared: guideDoc.getXmlFragment("default"),
      index: 1,
      createdBy: "other-guide",
      fill: (fragment) => {
        const paragraph = new Y.XmlElement("paragraph");
        paragraph.insert(0, [new Y.XmlText("the duke is a spy")]);
        fragment.insert(0, [paragraph]);
      },
    });
    await flush();
    expect(readingOrder(shared)).toEqual(["One", "[kept]", "Two", "Three"]);
    const block = controller.getBlock("kept")!;
    expect(block.editor.isEditable).toBe(false);
    expect(block.editor.getText()).toBe("the duke is a spy");
    // Read, not typed in.
    expect(block.editor.view.dom).toHaveAttribute("role", "document");
    expect(block.editor.view.dom).toHaveAttribute("aria-label", "Secret text");

    const writes = vi.fn();
    companion.on("update", writes);
    caretAtEndOf(shared, 0);
    expect(controller.insertSecret()).toBeNull();
    controller.deleteBlock("kept");
    // A player deletes the paragraph below the block, leaving its anchor
    // stale; it isn't rewritten.
    const start = player.state.doc.child(0).nodeSize;
    player.commands.deleteRange({
      from: start,
      to: start + player.state.doc.child(1).nodeSize,
    });
    await flush();
    await flush();
    expect(writes).not.toHaveBeenCalled();
    expect(readingOrder(shared)).toEqual(["One", "[kept]", "Three"]);
  });

  it("names each block, and says when the caret enters one or Backspace deletes it", async () => {
    const announce = vi.fn();
    const { controller, shared } = await setup({ announce });
    caretAtEndOf(shared, 0);
    const id = controller.insertSecret()!;
    await flush();
    const { editor } = controller.getBlock(id)!;
    expect(editor.view.dom).toHaveAttribute("aria-label", "Secret text");
    expect(editor.view.dom).not.toHaveAttribute("role", "document");
    expect(announce).toHaveBeenLastCalledWith("entered");

    editor.view.someProp("handleKeyDown", (f) =>
      f(editor.view, new KeyboardEvent("keydown", { key: "Backspace" })),
    );
    expect(announce).toHaveBeenLastCalledWith("deleted");
    expect(announce).not.toHaveBeenCalledWith("left");
  });

  it("leaves a secret's images out of the note when nobody copies them", async () => {
    const { shared, onGuideImagesPasted } = await setup();
    shared.commands.focus("end");
    const src = toGuideImageSrc("notes/n/one.png");
    shared.view.pasteHTML(`<p>text</p><img src="${src}">`);
    expect(onGuideImagesPasted).toHaveBeenCalledTimes(1);
    await flush();
    expect(shared.getHTML()).not.toContain("guide-image:");
    expect(shared.getText()).toContain("text");

    onGuideImagesPasted.mockClear();
    shared.view.pasteHTML(`<img src="https://example.com/a.png">`);
    expect(onGuideImagesPasted).not.toHaveBeenCalled();
    expect(shared.getHTML()).toContain("https://example.com/a.png");
  });

  it("puts a public copy where a secret's image was pasted", async () => {
    let resolve!: (srcs: string[]) => void;
    const publish = vi.fn(
      () => new Promise<string[]>((done) => (resolve = done)),
    );
    const { shared, player } = await setup({ publish });
    shared.commands.focus("end");
    const src = toGuideImageSrc("notes/n/one.png");
    shared.view.pasteHTML(`<p>pasted</p><img src="${src}">`);
    expect(publish).toHaveBeenCalledWith([src]);
    // Typing while the copy is made moves where it goes.
    shared.commands.insertContentAt(1, "Before ");
    resolve(["https://storage.test/public/copy.png"]);
    await flush();
    expect(readingOrder(shared)).toEqual([
      "Before One",
      "Two",
      "Threepasted",
      "",
    ]);
    expect(shared.state.doc.child(3).attrs.src).toBe(
      "https://storage.test/public/copy.png",
    );
    expect(player.getHTML()).not.toContain("guide-image:");
  });
  it("keeps images from secrets pasted into a block", async () => {
    const { controller, shared, companion, guideDoc } = await setup();
    addSecretBlock(companion, {
      id: "kept",
      shared: guideDoc.getXmlFragment("default"),
      index: 1,
      createdBy: "guide",
    });
    await flush();
    const block = controller.getBlock("kept")!.editor;
    block.commands.focus("end");
    const src = toGuideImageSrc("notes/n/one.png");
    block.view.pasteHTML(`<img src="${src}">`);
    expect(block.getHTML()).toContain(src);
    expect(shared.getHTML()).not.toContain("guide-image:");
  });

  it("copies images from outside the surface into its private storage", async () => {
    const outside = "https://storage.test/public/note.png";
    const copied = toGuideImageSrc("notes/this/copy.png");
    const copy = vi.fn(() => Promise.resolve(copied));
    const onCopyFailed = vi.fn();
    const { controller, shared } = await setup({
      images: {
        needsCopy: (src) => src === outside,
        copy,
        onCopyFailed,
      },
    });
    shared.commands.setContent(
      `<p>One</p><img src="${outside}"><img src="https://example.com/a.png">`,
    );
    shared.commands.setTextSelection({
      from: 0,
      to: shared.state.doc.content.size,
    });
    const id = controller.makeSecret()!;
    await flush();
    await flush();

    expect(copy).toHaveBeenCalledTimes(1);
    expect(copy).toHaveBeenCalledWith(outside);
    const html = controller.getBlock(id)!.editor.getHTML();
    expect(html).toContain(copied);
    expect(html).not.toContain(outside);
    expect(html).toContain("https://example.com/a.png");
    expect(onCopyFailed).not.toHaveBeenCalled();
  });

  it("says so when an image can't be copied, and tries it only once", async () => {
    const outside = "https://storage.test/public/note.png";
    const copy = vi.fn(() => Promise.reject(new Error("offline")));
    const onCopyFailed = vi.fn();
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { controller, companion, guideDoc } = await setup({
      images: { needsCopy: (src) => src === outside, copy, onCopyFailed },
    });
    addSecretBlock(companion, {
      id: "failing",
      shared: guideDoc.getXmlFragment("default"),
      index: 1,
      createdBy: "guide",
    });
    await flush();
    const block = controller.getBlock("failing")!.editor;
    block.commands.setImage({ src: outside });
    await flush();
    block.commands.insertContentAt(block.state.doc.content.size, "<p>more</p>");
    await flush();
    expect(onCopyFailed).toHaveBeenCalledTimes(1);
    expect(copy).toHaveBeenCalledTimes(1);
    expect(block.getHTML()).toContain(outside);
  });
});
