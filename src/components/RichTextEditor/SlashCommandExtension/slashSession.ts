import { Plugin, PluginKey, type Transaction } from "@tiptap/pm/state";
import { ySyncPluginKey } from "y-prosemirror";

import { findSlashQuery } from "./slashQuery";

/** Where the slash being typed is, or null when none is. */
type SlashSession = { from: number } | null;

const slashSessionKey = new PluginKey<SlashSession>("slashSession");
const END = "end";

// Yjs replaces the whole document for a change from the room, so positions
// don't carry over it.
function comesFromRoom(tr: Transaction): boolean {
  return !!tr.getMeta(ySyncPluginKey)?.isChangeOrigin;
}

/**
 * Follows a slash from when it is typed until its command ends, so the menu
 * opens for a command being written and stays away from a slash already in
 * the note. Escape ends it and leaves the text as it is.
 */
export function createSlashSessionPlugin(isMenuOpen: () => boolean) {
  return new Plugin<SlashSession>({
    key: slashSessionKey,
    state: {
      init: () => null,
      apply: (tr, session, _, state) => {
        if (tr.getMeta(slashSessionKey) === END) return null;
        const match = state.selection.empty
          ? findSlashQuery(state.selection.$from)
          : null;
        if (!match) return null;
        const { from } = match.range;
        if (session) {
          const continues =
            comesFromRoom(tr) || from === tr.mapping.map(session.from, -1);
          if (continues) return { from };
        }
        const typedSlash =
          tr.docChanged && !comesFromRoom(tr) && match.query === "";
        return typedSlash ? { from } : null;
      },
    },
    props: {
      handleKeyDown: (view, event) => {
        if (event.key !== "Escape" || !isMenuOpen()) return false;
        view.dispatch(view.state.tr.setMeta(slashSessionKey, END));
        return true;
      },
    },
  });
}

export { slashSessionKey };
