import type { EditorState } from "@tiptap/pm/state";
import { TextSelection } from "@tiptap/pm/state";
import type { Editor, Range } from "@tiptap/react";
import {
  absolutePositionToRelativePosition,
  relativePositionToAbsolutePosition,
  ySyncPluginKey,
} from "y-prosemirror";
import type * as Y from "yjs";

// Where the caret's block is in the shared document. It holds through edits
// from here and from the room, which positions in the editor don't.
function markPosition(state: EditorState, pos: number) {
  const sync = ySyncPluginKey.getState(state);
  if (!sync?.binding) return null;
  return absolutePositionToRelativePosition(
    pos,
    sync.type,
    sync.binding.mapping,
  ) as Y.RelativePosition;
}

function findPosition(state: EditorState, mark: Y.RelativePosition | null) {
  const sync = ySyncPluginKey.getState(state);
  if (!mark || !sync?.binding) return null;
  return relativePositionToAbsolutePosition(
    sync.doc,
    sync.type,
    mark,
    sync.binding.mapping,
  );
}

/** Where a card can go next to the block at `pos`: before it, else after. */
function getCardPosition(state: EditorState, pos: number | null): number {
  const { doc, schema } = state;
  const card = schema.nodes.logEntryNode;
  if (pos === null) return doc.content.size;
  const $pos = doc.resolve(Math.min(pos, doc.content.size));
  for (let depth = $pos.depth; depth > 0; depth--) {
    const parent = $pos.node(depth - 1);
    const index = $pos.index(depth - 1);
    if (parent.canReplaceWith(index, index, card)) return $pos.before(depth);
    if (parent.canReplaceWith(index + 1, index + 1, card)) {
      return $pos.after(depth);
    }
  }
  return doc.content.size;
}

/**
 * Takes a command's text out of the note and leaves the caret on the line
 * after it, ready to write on. Returns what puts a roll's card between the
 * two once the roll is saved, wherever that line has moved to by then.
 */
export function makeRoomForRollCard(
  editor: Editor,
  range: Range,
): (logId: string) => void {
  const { tr, doc, schema } = editor.state;
  const $from = doc.resolve(range.from);
  const spaceBefore = /\s$/.test(
    $from.parent.textBetween(0, $from.parentOffset, undefined, "\ufffc"),
  );
  const start = range.from - (spaceBefore ? 1 : 0);
  tr.delete(start, range.to);
  const $start = tr.doc.resolve(start);
  if ($start.parentOffset > 0) {
    const atEnd = $start.parentOffset === $start.parent.content.size;
    tr.split(start, 1, atEnd ? [{ type: schema.nodes.paragraph }] : undefined);
    tr.setSelection(TextSelection.create(tr.doc, start + 2));
  }
  editor.view.dispatch(tr.scrollIntoView());

  const mark = markPosition(editor.state, editor.state.selection.$from.start());

  return (logId) => {
    if (editor.isDestroyed) return;
    const { state, view } = editor;
    view.dispatch(
      state.tr.insert(
        getCardPosition(state, findPosition(state, mark)),
        state.schema.nodes.logEntryNode.create({ logId }),
      ),
    );
  };
}
