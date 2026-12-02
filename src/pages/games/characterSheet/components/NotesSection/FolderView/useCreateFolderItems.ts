import { useGameId } from "pages/games/gamePageLayout/hooks/useGameId";

import { useUID } from "stores/auth.store";
import { useNotesStore } from "stores/notes.store";

// Creates a note or a subfolder inside a folder. Shared by the folder toolbar
// and the empty state of the viewer's own notes. A new folder inherits its
// parent's permissions; a new note goes after the folder's last note, or is
// 1 in an empty folder.
export function useCreateFolderItems(folderId: string) {
  const uid = useUID();
  const gameId = useGameId();

  const folder = useNotesStore((store) => store.folderState.folders[folderId]);
  const nextNoteOrder = useNotesStore((store) => {
    let highestOrder: number | undefined;
    Object.values(store.noteState.notes).forEach((note) => {
      if (
        note.parentFolderId === folderId &&
        (highestOrder === undefined || note.order > highestOrder)
      ) {
        highestOrder = note.order;
      }
    });
    return (highestOrder ?? 0) + 1;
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
