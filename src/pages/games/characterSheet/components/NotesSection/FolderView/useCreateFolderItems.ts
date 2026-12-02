import { useGameId } from "pages/games/gamePageLayout/hooks/useGameId";

import { useUID } from "stores/auth.store";
import { useNotesStore } from "stores/notes.store";

// Creates a note or a subfolder inside a folder. Shared by the folder toolbar
// and the empty state of the viewer's own notes. A new folder inherits its
// parent's permissions; a new note goes to the end of the folder.
export function useCreateFolderItems(folderId: string) {
  const uid = useUID();
  const gameId = useGameId();

  const folder = useNotesStore((store) => store.folderState.folders[folderId]);
  const nextNoteOrder = useNotesStore((store) => {
    let highestOrder = Number.MIN_VALUE;
    Object.values(store.noteState.notes).forEach((note) => {
      if (note.parentFolderId === folderId) {
        if (note.order > highestOrder) {
          highestOrder = note.order;
        }
      }
    });
    return highestOrder + 1;
  });

  const addFolder = useNotesStore((store) => store.createFolder);
  const addNote = useNotesStore((store) => store.createNote);

  const createFolder = (name: string) => {
    if (uid && folder) {
      addFolder(
        uid,
        gameId,
        folderId,
        name,
        1,
        folder.readPermissions,
        folder.editPermissions,
      ).catch(() => {});
    }
  };

  const createNote = (name: string) => {
    if (uid) {
      addNote(gameId, uid, folderId, name, nextNoteOrder).catch(() => {});
    }
  };

  return { createFolder, createNote };
}
