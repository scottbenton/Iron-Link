import { useTranslation } from "react-i18next";

import { SortableHandle, useSortableItem } from "ui/components/Sortable";
import { NoteCard } from "ui/game/NoteCard";
import { FileTextIcon } from "ui/icons";

import { INote } from "services/notes.service";

import { NoteItemCardMenu } from "../NoteItemActions";
import { useNotesItemLink } from "../hooks/useNotesItemLink";
import { useNoteSharedMarker } from "./useNoteSharedMarker";

export interface SortableNoteItemProps {
  id: string;
  note: INote;
}

/** A note's card with a handle that drags it or opens its Move menu. */
export function SortableNoteItem(props: SortableNoteItemProps) {
  const { id, note } = props;
  const { t } = useTranslation();
  const getLink = useNotesItemLink();
  const sharedMarker = useNoteSharedMarker(note.readPermissions);

  const item = useSortableItem({ id });

  return (
    <NoteCard
      ref={item.setNodeRef}
      style={item.style}
      icon={<FileTextIcon />}
      title={note.title}
      marker={sharedMarker}
      subtitle={t("notes.folder-view.note", "Note")}
      link={getLink({ type: "note", itemId: id })}
      start={
        <SortableHandle
          item={item}
          label={t("notes.sort.handle", "Move {{name}}", { name: note.title })}
        />
      }
      action={<NoteItemCardMenu item={{ type: "note", id }} />}
    />
  );
}
