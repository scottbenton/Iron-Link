import type { Editor } from "@tiptap/react";
import { create } from "zustand";

/**
 * The editors of the notes open on this page that this person can edit, by
 * note id, so Send to Note on a roll's card adds to a note through the editor
 * already in its live room. Apart from the notes store, whose selectors
 * compare with deepEqual and would walk a whole editor.
 */
interface NoteEditorsState {
  editors: Record<string, Editor>;
  setEditor: (noteId: string, editor: Editor) => void;
  /** Clears a note's editor only if it is still this one. */
  clearEditor: (noteId: string, editor: Editor) => void;
}

export const useNoteEditorsStore = create<NoteEditorsState>()((set) => ({
  editors: {},
  setEditor: (noteId, editor) =>
    set((state) => ({ editors: { ...state.editors, [noteId]: editor } })),
  clearEditor: (noteId, editor) =>
    set((state) => {
      if (state.editors[noteId] !== editor) return state;
      const editors = { ...state.editors };
      delete editors[noteId];
      return { editors };
    }),
}));
