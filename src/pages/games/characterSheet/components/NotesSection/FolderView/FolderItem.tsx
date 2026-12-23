import { useTranslation } from "react-i18next";

import { NoteCard } from "ui/game/NoteCard";
import { FolderIcon } from "ui/icons";

import { INoteFolder } from "services/noteFolders.service";

import { NoteItemCardMenu } from "../NoteItemActions";
import { useNotesItemLink } from "../hooks/useNotesItemLink";
import { getItemName } from "./getFolderName";
import { useNoteSharedMarker } from "./useNoteSharedMarker";

export interface FolderItemProps {
  folderId: string;
  folder: INoteFolder;
}

/**
 * A folder's card in its parent's grid: opens the folder, with its menu and
 * a marker when it is shared.
 */
export function FolderItem(props: FolderItemProps) {
  const { folderId, folder } = props;
  const { t } = useTranslation();
  const getLink = useNotesItemLink();
  const sharedMarker = useNoteSharedMarker(folder.readPermissions);

  return (
    <NoteCard
      icon={<FolderIcon />}
      title={getItemName({
        name: folder.name,
        isRootPlayerFolder: folder.isRootPlayerFolder,
        t,
      })}
      marker={sharedMarker}
      subtitle={t("notes.folder-view.folder", "Folder")}
      link={getLink({ type: "folder", itemId: folderId })}
      action={<NoteItemCardMenu item={{ type: "folder", id: folderId }} />}
    />
  );
}
