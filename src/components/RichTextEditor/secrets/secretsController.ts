import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import {
  EditorState,
  NodeSelection,
  Plugin,
  Selection,
  TextSelection,
} from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";
import { Editor, Extension, Extensions } from "@tiptap/react";
import {
  prosemirrorJSONToYXmlFragment,
  ySyncPlugin,
  ySyncPluginKey,
  yUndoPluginKey,
} from "y-prosemirror";
import * as Y from "yjs";

import { topLevelIndexToPos } from "./secretAnchors";
import {
  PlacedSecretBlock,
  addSecretBlock,
  deleteSecretBlock,
  getSecretBlockFragment,
  getSecretBlocks,
  placeSecretBlocks,
  secretsEditOrigin,
} from "./secretsDocument";
import { UndoCoordinator } from "./undoCoordinator";

export interface SecretBlockView {
  id: string;
  // The widget's element in the shared editor, which the block renders into.
  dom: HTMLElement;
  editor: Editor;
}

export interface SecretsControllerOptions {
  companion: Y.Doc;
  userId: string | undefined;
  // The extensions every rich text editor shares (formatting, images,
  // mentions), for the editors inside blocks.
  blockExtensions: Extensions;
  // A Guide who can't edit the surface reads its secrets but changes nothing:
  // blocks aren't editable, none are added or deleted, and anchors aren't
  // rewritten.
  readOnly?: boolean;
  // The accessible name of each block's text, "Secret text".
  label?: string;
  // Tells a screen reader user the caret moved into a block or back into the
  // note, or that a block was deleted.
  announce?: (event: SecretsAnnouncement) => void;
  createId?: () => string;
  // Images that land in a block but live elsewhere (in the note's public
  // storage, or another surface's secrets) are copied into this surface's
  // private storage, and the block then shows the copy.
  images?: {
    needsCopy: (src: unknown) => boolean;
    copy: (src: string) => Promise<string>;
    onCopyFailed: () => void;
  };
}

type Listener = () => void;

export type SecretsAnnouncement = "entered" | "left" | "deleted";

// Runs a Guide's secrets for one surface: places each block of the companion
// document in the shared editor, owns one editor per block, keeps track of
// which editor has focus for the toolbar, moves the caret between the note and
// blocks, and routes undo. The shared editor gets it through
// SecretBlocksExtension; React reads it through subscribe/getSnapshot.
export class SecretsController {
  public readonly companion: Y.Doc;
  public readonly undo = new UndoCoordinator();
  private readonly companionUndo: Y.UndoManager;
  private readonly options: SecretsControllerOptions;

  private shared: Editor | null = null;
  private blocks = new Map<string, SecretBlockView>();
  private placed: PlacedSecretBlock[] = [];
  private activeBlockId: string | null = null;
  private pendingFocus: { id: string; where: "start" | "end" } | null = null;
  // The side of the note where leaving a block last added an empty paragraph.
  private edgeParagraph: -1 | 1 | null = null;
  private listeners = new Set<Listener>();
  private snapshot = { version: 0, activeBlockId: null as string | null };
  private destroyed = false;
  // Image sources being copied, and those whose copy failed (not retried).
  private copyingImages = new Set<string>();
  private failedImages = new Set<string>();

  constructor(options: SecretsControllerOptions) {
    this.options = options;
    this.companion = options.companion;
    const blocksMap = getSecretBlocks(this.companion);
    this.companionUndo = new Y.UndoManager([blocksMap], {
      trackedOrigins: new Set([ySyncPluginKey, secretsEditOrigin]),
      captureTransaction: (tr) => tr.meta.get("addToHistory") !== false,
    });
    blocksMap.forEach((_, id) =>
      this.companionUndo.addToScope(getSecretBlockFragment(this.companion, id)),
    );
    this.undo.track("secrets", this.companionUndo);
    blocksMap.observeDeep(this.onCompanionChange);
  }

  // Called by the shared editor's plugin view.
  public attachShared(editor: Editor) {
    this.shared = editor;
    const undoManager = yUndoPluginKey.getState(editor.state)?.undoManager as
      | Y.UndoManager
      | undefined;
    if (undoManager) this.undo.track("shared", undoManager);
    editor.on("selectionUpdate", this.onSharedSelection);
    this.refreshDecorations();
  }

  public detachShared(editor: Editor) {
    if (this.shared !== editor) return;
    editor.off("selectionUpdate", this.onSharedSelection);
    this.shared = null;
    this.undo.untrack("shared");
  }

  private onCompanionChange = (events: Y.YEvent<Y.AbstractType<unknown>>[]) => {
    events.forEach((event) => {
      if (event.target === getSecretBlocks(this.companion)) {
        event.changes.keys.forEach((change, id) => {
          if (change.action === "add") {
            this.companionUndo.addToScope(
              getSecretBlockFragment(this.companion, id),
            );
          }
        });
      }
    });
    this.refreshDecorations();
  };

  public refreshDecorations() {
    const shared = this.shared;
    if (!shared || shared.isDestroyed) return;
    // Not inside another editor's dispatch.
    queueMicrotask(() => {
      if (shared.isDestroyed || this.destroyed) return;
      shared.view.dispatch(
        shared.state.tr
          .setMeta(SECRETS_REFRESH_META, true)
          .setMeta("addToHistory", false),
      );
    });
  }

  // Where every live block renders, for the shared editor's decorations.
  // Rewrites stale anchors, since only a Guide's editor builds these, unless
  // this Guide may not edit.
  public place(sharedDoc: Y.Doc, fragment: Y.XmlFragment) {
    this.placed = placeSecretBlocks(this.companion, sharedDoc, fragment, {
      refresh: !this.options.readOnly,
    });
    const live = new Set(this.placed.map((p) => p.id));
    let changed = false;
    this.placed.forEach(({ id }) => {
      if (!this.blocks.has(id)) {
        this.blocks.set(id, this.createBlock(id));
        changed = true;
      }
    });
    this.blocks.forEach((block, id) => {
      if (!live.has(id)) {
        block.editor.destroy();
        this.blocks.delete(id);
        if (this.activeBlockId === id) this.activeBlockId = null;
        changed = true;
      }
    });
    if (changed) this.emit();
    return this.placed;
  }

  public getBlock(id: string) {
    return this.blocks.get(id);
  }

  // Blocks in reading order.
  public getBlocks(): SecretBlockView[] {
    return this.placed.flatMap(({ id }) => {
      const block = this.blocks.get(id);
      return block ? [block] : [];
    });
  }

  public getActiveEditor(): Editor | null {
    return this.activeBlockId
      ? (this.blocks.get(this.activeBlockId)?.editor ?? null)
      : null;
  }

  private createBlock(id: string): SecretBlockView {
    const dom = document.createElement("div");
    dom.className = "secret-block";
    dom.dataset.secretBlockId = id;
    dom.contentEditable = "false";
    const fragment = getSecretBlockFragment(this.companion, id);
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const controller = this;
    const { readOnly, label } = this.options;
    const editor = new Editor({
      editable: !readOnly,
      editorProps: {
        attributes: {
          ...(readOnly ? { role: "document" } : { "aria-multiline": "true" }),
          ...(label && { "aria-label": label }),
        },
      },
      extensions: [
        ...this.options.blockExtensions,
        Extension.create({
          name: "secretBlock",
          addProseMirrorPlugins: () => [
            ySyncPlugin(fragment),
            new Plugin({
              view: () => {
                queueMicrotask(() => controller.copyImagesInto(editor));
                return {
                  update: (view, prevState) => {
                    if (!view.state.doc.eq(prevState.doc)) {
                      controller.copyImagesInto(editor);
                    }
                    // The block sits in a widget of the note, where the
                    // browser doesn't keep a moving caret in view itself.
                    if (
                      view.hasFocus() &&
                      !view.state.selection.eq(prevState.selection)
                    ) {
                      queueMicrotask(() => {
                        if (!view.isDestroyed && view.hasFocus()) {
                          view.dispatch(
                            view.state.tr
                              .scrollIntoView()
                              .setMeta("addToHistory", false),
                          );
                        }
                      });
                    }
                  },
                };
              },
            }),
          ],
          addKeyboardShortcuts() {
            return {
              "Mod-z": () => controller.undo.undo(),
              "Shift-Mod-z": () => controller.undo.redo(),
              "Mod-y": () => controller.undo.redo(),
              ArrowUp: ({ editor }) =>
                controller.leaveIfAtEdge(id, editor, "up"),
              ArrowLeft: ({ editor }) =>
                controller.leaveIfAtEdge(id, editor, "left"),
              ArrowDown: ({ editor }) =>
                controller.leaveIfAtEdge(id, editor, "down"),
              ArrowRight: ({ editor }) =>
                controller.leaveIfAtEdge(id, editor, "right"),
              Backspace: ({ editor }) => {
                if (!editor.isEmpty || !editor.isEditable) return false;
                controller.deleteBlock(id);
                return true;
              },
            };
          },
        }),
      ],
      onFocus: () => this.setActiveBlock(id),
      onBlur: () => {
        // The toolbar keeps acting on the block while it takes a click.
      },
      onTransaction: () => {
        if (this.activeBlockId === id) this.emit();
      },
    });
    return { id, dom, editor };
  }

  // Starts copying the block's images that live outside this surface's
  // private storage, then points the block at each copy.
  private copyImagesInto(editor: Editor) {
    const images = this.options.images;
    if (!images || this.options.readOnly || editor.isDestroyed) return;
    editor.state.doc.descendants((node) => {
      const { src } = node.attrs;
      if (
        node.type.name !== "image" ||
        typeof src !== "string" ||
        this.copyingImages.has(src) ||
        this.failedImages.has(src) ||
        !images.needsCopy(src)
      ) {
        return;
      }
      this.copyingImages.add(src);
      images
        .copy(src)
        .then((copy) => this.replaceImageSrc(src, copy))
        .catch((e) => {
          console.error(e);
          this.failedImages.add(src);
          if (!this.destroyed) images.onCopyFailed();
        })
        .finally(() => this.copyingImages.delete(src));
    });
  }

  // Points every block image showing `from` at `to`, in any block, since
  // the same image may have been pasted into several.
  private replaceImageSrc(from: string, to: string) {
    if (this.destroyed) return;
    this.blocks.forEach(({ editor }) => {
      if (editor.isDestroyed) return;
      const tr = editor.state.tr;
      editor.state.doc.descendants((node, pos) => {
        if (node.type.name === "image" && node.attrs.src === from) {
          tr.setNodeMarkup(pos, undefined, { ...node.attrs, src: to });
        }
      });
      if (tr.docChanged) {
        editor.view.dispatch(tr.setMeta("addToHistory", false));
      }
    });
  }

  public setActiveBlock(id: string | null, announce = true) {
    if (this.activeBlockId === id) return;
    const previous = this.activeBlockId
      ? this.blocks.get(this.activeBlockId)?.editor
      : this.shared;
    if (previous) releaseNodeSelection(previous);
    this.activeBlockId = id;
    if (id) this.dropEdgeParagraphIfLeft();
    if (announce) this.options.announce?.(id ? "entered" : "left");
    this.emit();
  }

  // Called when a block's editor has mounted, to give it focus if it was just
  // inserted or entered with the keyboard.
  public takePendingFocus(id: string) {
    if (this.pendingFocus?.id !== id) return;
    const { where } = this.pendingFocus;
    this.pendingFocus = null;
    this.blocks.get(id)?.editor.commands.focus(where);
  }

  private focusBlock(id: string, where: "start" | "end") {
    const block = this.blocks.get(id);
    if (block && block.dom.isConnected && block.editor.view.dom.isConnected) {
      // At once, not a frame later as Tiptap's focus command does: a key
      // pressed in between would still go to the note and carry the caret
      // past the block.
      const { view } = block.editor;
      const { doc } = view.state;
      const selection =
        where === "start" ? Selection.atStart(doc) : Selection.atEnd(doc);
      // Focus first: ProseMirror only scrolls to a selection the browser's
      // caret is in, and that is still in the note until then.
      window.getSelection()?.removeAllRanges();
      view.focus();
      view.dispatch(view.state.tr.setSelection(selection).scrollIntoView());
    } else {
      this.pendingFocus = { id, where };
    }
    this.setActiveBlock(id);
  }

  // Up or Left at a block's start, or Down or Right at its end, returns to
  // the note (or the next block at the same boundary).
  private leaveIfAtEdge(
    id: string,
    editor: Editor,
    key: "up" | "left" | "down" | "right",
  ) {
    const { doc } = editor.state;
    const backward = key === "up" || key === "left";
    // An image first or last in the block, selected whole.
    const selected = editor.state.selection;
    if (selected instanceof NodeSelection && selected.$from.depth === 0) {
      const index = selected.$from.index(0);
      if (index !== (backward ? 0 : doc.childCount - 1)) return false;
      return this.leaveBlock(id, backward ? -1 : 1);
    }
    const selection = readCaret(editor.view);
    if (!selection.empty) return false;
    let atEdge: boolean;
    if (key === "left") {
      atEdge = selection.from <= TextSelection.atStart(doc).from;
    } else if (key === "right") {
      atEdge = selection.from >= TextSelection.atEnd(doc).from;
    } else {
      // On the first or last line of the block.
      const edge = backward
        ? TextSelection.atStart(doc)
        : TextSelection.atEnd(doc);
      atEdge =
        selection.$from.sameParent(edge.$from) &&
        editor.view.endOfTextblock(key);
    }
    if (!atEdge) return false;
    return this.leaveBlock(id, backward ? -1 : 1);
  }

  private leaveBlock(id: string, direction: -1 | 1) {
    const shared = this.shared;
    const at = this.placed.findIndex((p) => p.id === id);
    if (!shared || at < 0) return false;
    const { index } = this.placed[at];
    // Another block at the same boundary comes first.
    const next = this.placed[at + direction];
    if (next && next.index === index) {
      this.focusBlock(next.id, direction > 0 ? "start" : "end");
      return true;
    }
    const doc = shared.state.doc;
    const atEdge =
      (direction < 0 && index === 0) ||
      (direction > 0 && index >= doc.childCount);
    if (atEdge) return this.leaveIntoNewParagraph(direction);
    const $boundary = doc.resolve(topLevelIndexToPos(doc, index));
    // On focus ProseMirror reads the DOM selection, which is still inside the
    // block, and would map it to the widget's boundary: clear it, focus, then
    // place the caret.
    window.getSelection()?.removeAllRanges();
    shared.view.focus();
    shared.view.dispatch(
      shared.state.tr
        // An image next to the block is selected rather than skipped.
        .setSelection(
          Selection.findFrom($boundary, direction) ??
            Selection.near($boundary, direction),
        )
        .scrollIntoView(),
    );
    this.setActiveBlock(null);
    return true;
  }

  // A block at the very start or end of the note has nothing past it, so
  // leaving that way adds an empty paragraph there for the caret. Its anchor
  // holds the block to the node on its other side.
  private leaveIntoNewParagraph(direction: -1 | 1) {
    const shared = this.shared;
    const paragraph = shared?.schema.nodes.paragraph;
    if (!shared || !paragraph || !shared.isEditable) return false;
    const at = direction < 0 ? 0 : shared.state.doc.content.size;
    window.getSelection()?.removeAllRanges();
    shared.view.focus();
    const tr = shared.state.tr
      .insert(at, paragraph.create())
      .setMeta("addToHistory", false);
    shared.view.dispatch(
      tr.setSelection(TextSelection.create(tr.doc, at + 1)).scrollIntoView(),
    );
    this.setActiveBlock(null);
    this.edgeParagraph = direction;
    return true;
  }

  private onSharedSelection = () => {
    // Wait for the transaction that moved the caret to finish dispatching.
    queueMicrotask(() => this.dropEdgeParagraphIfLeft());
  };

  // The paragraph added by leaveIntoNewParagraph goes again once the caret
  // leaves it with nothing typed, so stepping out of a block leaves no trace.
  private dropEdgeParagraphIfLeft() {
    const direction = this.edgeParagraph;
    const shared = this.shared;
    if (direction === null || !shared || shared.isDestroyed) return;
    const { doc, selection } = shared.state;
    const index = direction < 0 ? 0 : doc.childCount - 1;
    const node = doc.maybeChild(index);
    if (!node || node.type.name !== "paragraph" || node.content.size > 0) {
      this.edgeParagraph = null;
      return;
    }
    const start = topLevelIndexToPos(doc, index);
    const end = start + node.nodeSize;
    const inside = selection.from >= start && selection.to <= end;
    if (inside && !this.activeBlockId) return;
    this.edgeParagraph = null;
    if (doc.childCount < 2) return;
    shared.view.dispatch(
      shared.state.tr.delete(start, end).setMeta("addToHistory", false),
    );
  }

  // Down or Right at the end of the node above a block, or Up or Left at the
  // start of the node below one, moves into the block.
  public enterFromShared(key: "up" | "left" | "down" | "right") {
    const shared = this.shared;
    if (!shared) return false;
    const { state, view } = shared;
    const backward = key === "up" || key === "left";
    // An image (or other leaf) beside a block is selected whole, so any
    // arrow away from it toward the block goes in.
    const { selection } = state;
    if (selection instanceof NodeSelection && selection.$from.depth === 0) {
      return this.enterBeside(selection.$from.index(0), backward);
    }
    const caret = readCaret(view);
    if (!caret.empty || state.doc.childCount === 0) return false;
    // Firefox can leave the caret between two blocks after a line move, at
    // the end of the one above; read it as inside that one.
    const $from = caret.$from.parent.inlineContent
      ? caret.$from
      : (Selection.findFrom(caret.$from, backward ? 1 : -1, true)?.$from ??
        caret.$from);
    const top = $from.index(0);
    const node = state.doc.maybeChild(top);
    if (!node) return false;
    const start = topLevelIndexToPos(state.doc, top);
    const edge = backward
      ? TextSelection.near(state.doc.resolve(start + 1), 1)
      : TextSelection.near(state.doc.resolve(start + node.nodeSize - 1), -1);
    const atEdge =
      key === "left" || key === "right"
        ? backward
          ? $from.pos <= edge.from
          : $from.pos >= edge.from
        : $from.sameParent(edge.$from) &&
          (view.endOfTextblock(key) || onSameLine(view, $from.pos, edge.from));
    if (!atEdge) return false;
    return this.enterBeside(top, backward);
  }

  // Focuses the block right after the top-level node at `top`, or with
  // `backward` the one right before it.
  private enterBeside(top: number, backward: boolean) {
    if (!backward) {
      const block = this.placed.find((p) => p.index === top + 1);
      if (!block) return false;
      this.focusBlock(block.id, "start");
      return true;
    }
    const before = this.placed.filter((p) => p.index === top);
    if (before.length === 0) return false;
    this.focusBlock(before[before.length - 1].id, "end");
    return true;
  }

  // A click in the note's margin below a block at its very end, or above one
  // at its very start, starts a new line there, as the arrow keys do.
  public clickPastEdge(event: MouseEvent) {
    const shared = this.shared;
    if (
      !shared ||
      this.options.readOnly ||
      event.button !== 0 ||
      event.target !== shared.view.dom
    ) {
      return false;
    }
    const childCount = shared.state.doc.childCount;
    const last = this.placed[this.placed.length - 1];
    const lastDom = last && this.blocks.get(last.id)?.dom;
    if (
      last?.index === childCount &&
      lastDom &&
      event.clientY > lastDom.getBoundingClientRect().bottom
    ) {
      event.preventDefault();
      return this.leaveIntoNewParagraph(1);
    }
    const first = this.placed[0];
    const firstDom = first && this.blocks.get(first.id)?.dom;
    if (
      first?.index === 0 &&
      firstDom &&
      event.clientY < firstDom.getBoundingClientRect().top
    ) {
      event.preventDefault();
      return this.leaveIntoNewParagraph(-1);
    }
    return false;
  }

  public onSharedFocus() {
    this.setActiveBlock(null);
  }

  // The top-level boundary nearest the caret in the shared note: after the
  // node holding it, or the end of the note when it isn't in the note.
  private getInsertIndex() {
    const shared = this.shared;
    if (!shared) return 0;
    if (this.activeBlockId) {
      const active = this.placed.find((p) => p.id === this.activeBlockId);
      if (active) return active.index;
    }
    const doc = shared.state.doc;
    if (!shared.isFocused && !shared.isEditable) return doc.childCount;
    return Math.min(shared.state.selection.$from.index(0) + 1, doc.childCount);
  }

  private newId() {
    return this.options.createId?.() ?? crypto.randomUUID();
  }

  // Adds an empty block at the caret's boundary and moves the caret into it.
  public insertSecret() {
    if (this.options.readOnly) return null;
    const binding = this.shared && getSharedBinding(this.shared.state);
    if (!binding) return null;
    const id = this.newId();
    const index = this.getInsertIndex();
    this.addBlock(id, binding, index);
    this.focusBlock(id, "start");
    return id;
  }

  // Moves the shared note's selection into a new block. Players who loaded
  // the note or were in its room may already have seen the text.
  public makeSecret() {
    if (this.options.readOnly) return null;
    const shared = this.shared;
    const binding = shared && getSharedBinding(shared.state);
    if (!shared || !binding || shared.state.selection.empty) return null;
    const { from, to } = shared.state.selection;
    const content = getSelectionAsDocument(shared.state.doc, from, to);
    if (!content) return null;
    shared.chain().focus().deleteSelection().run();
    const id = this.newId();
    const index = this.takeEmptyTopLevelNode() ?? this.getInsertIndex();
    this.addBlock(id, binding, index, (blockFragment) => {
      prosemirrorJSONToYXmlFragment(
        shared.schema,
        content.toJSON(),
        blockFragment,
      );
    });
    this.focusBlock(id, "end");
    return id;
  }

  // When moving whole paragraphs leaves the caret in an empty one, removes
  // it so the block takes its place, and returns its index.
  private takeEmptyTopLevelNode() {
    const shared = this.shared;
    if (!shared) return null;
    const { $from } = shared.state.selection;
    const doc = shared.state.doc;
    if ($from.depth !== 1 || $from.parent.content.size > 0) return null;
    if (doc.childCount < 2) return null;
    const index = $from.index(0);
    const start = topLevelIndexToPos(doc, index);
    shared.view.dispatch(
      shared.state.tr.delete(start, start + $from.parent.nodeSize),
    );
    return index;
  }

  private addBlock(
    id: string,
    shared: SharedBinding,
    index: number,
    fill?: (fragment: Y.XmlFragment) => void,
  ) {
    // Later blocks at one boundary sort after earlier ones.
    this.companionUndo.stopCapturing();
    addSecretBlock(this.companion, {
      id,
      shared: shared.fragment,
      index,
      createdBy: this.options.userId,
      fill,
    });
    this.companionUndo.stopCapturing();
    this.place(shared.doc, shared.fragment);
  }

  // Marks a block deleted, so undo brings it back, and returns the caret to
  // the note where the block was.
  public deleteBlock(id: string) {
    if (this.options.readOnly) return;
    const placed = this.placed.find((p) => p.id === id);
    const shared = this.shared;
    this.companionUndo.stopCapturing();
    deleteSecretBlock(this.companion, id);
    this.companionUndo.stopCapturing();
    this.setActiveBlock(null, false);
    this.options.announce?.("deleted");
    if (shared && placed && shared.isEditable) {
      const doc = shared.state.doc;
      const pos = Math.max(0, topLevelIndexToPos(doc, placed.index) - 1);
      shared.view.focus();
      shared.view.dispatch(
        shared.state.tr.setSelection(
          TextSelection.near(shared.state.doc.resolve(pos), -1),
        ),
      );
    }
  }

  public subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  public getSnapshot = () => this.snapshot;

  private emit() {
    this.snapshot = {
      version: this.snapshot.version + 1,
      activeBlockId: this.activeBlockId,
    };
    this.listeners.forEach((listener) => listener());
  }

  public destroy() {
    this.destroyed = true;
    getSecretBlocks(this.companion).unobserveDeep(this.onCompanionChange);
    this.blocks.forEach((block) => block.editor.destroy());
    this.blocks.clear();
    this.undo.destroy();
    this.companionUndo.destroy();
    this.listeners.clear();
  }
}

export const SECRETS_REFRESH_META = "secretsRefresh";

// An image selected in an editor the caret has left would stay outlined,
// with its toolbar open: put that editor's selection in text beside it.
// The editor no longer has focus, so the browser's caret stays put.
function releaseNodeSelection(editor: Editor) {
  if (editor.isDestroyed) return;
  const { state, view } = editor;
  const { selection } = state;
  if (!(selection instanceof NodeSelection)) return;
  const text =
    Selection.findFrom(selection.$from, -1, true) ??
    Selection.findFrom(selection.$to, 1, true);
  if (!text) return;
  view.dispatch(state.tr.setSelection(text).setMeta("addToHistory", false));
}

// Whether two positions are drawn on one line. ProseMirror's own test for
// the last line reads the caret's box, which browsers draw differently at
// the end of a line.
function onSameLine(view: EditorView, a: number, b: number) {
  try {
    const first = view.coordsAtPos(a);
    const second = view.coordsAtPos(b);
    return first.top < second.bottom && first.bottom > second.top;
  } catch {
    return false;
  }
}

// The caret as the DOM has it. ProseMirror reads a selection the browser
// moved (End, Home, a click) a moment later, and an arrow key that reads the
// old one lets the browser's own move carry the caret out of a block.
function readCaret(view: EditorView) {
  const { state } = view;
  const dom =
    "getSelection" in view.root ? (view.root as Document).getSelection() : null;
  if (dom?.focusNode && view.dom.contains(dom.focusNode)) {
    try {
      const head = view.posAtDOM(dom.focusNode, dom.focusOffset);
      const anchor = dom.anchorNode
        ? view.posAtDOM(dom.anchorNode, dom.anchorOffset)
        : head;
      const $from = state.doc.resolve(Math.min(anchor, head));
      return { empty: anchor === head, $from, from: $from.pos };
    } catch {
      // Fall back to ProseMirror's own selection.
    }
  }
  const { selection } = state;
  return {
    empty: selection.empty,
    $from: selection.$from,
    from: selection.from,
  };
}

export interface SharedBinding {
  doc: Y.Doc;
  fragment: Y.XmlFragment;
}

// The shared note's Yjs document and fragment, from its editor's sync plugin.
export function getSharedBinding(state: EditorState): SharedBinding | null {
  const sync = ySyncPluginKey.getState(state);
  const fragment = sync?.type as Y.XmlFragment | undefined;
  const doc = sync?.doc as Y.Doc | undefined;
  return fragment && doc ? { fragment, doc } : null;
}

// The selected part of `doc` as a document of its own, or null when it can't
// be one.
function getSelectionAsDocument(
  doc: ProseMirrorNode,
  from: number,
  to: number,
): ProseMirrorNode | null {
  // From the top, so text inside one paragraph keeps its paragraph.
  const slice = doc.slice(from, to, true);
  try {
    const node = doc.type.createAndFill(null, slice.content);
    return node && node.textContent.trim().length > 0 ? node : null;
  } catch (e) {
    console.error(e);
    return null;
  }
}
