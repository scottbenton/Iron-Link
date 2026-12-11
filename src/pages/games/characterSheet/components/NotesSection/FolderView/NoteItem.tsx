import { useTranslation } from "react-i18next";

import { NoteCard } from "ui/game/NoteCard";
import { FileTextIcon } from "ui/icons";

import { INote } from "services/notes.service";

import { NoteItemCardMenu } from "../NoteItemActions";
import { useNotesItemLink } from "../hooks/useNotesItemLink";

export interface NoteItemProps {
  id: string;
  note: INote;
}

/** A note's card in its folder: opens the note, with its menu. */
export function NoteItem(props: NoteItemProps) {
  const { id, note } = props;
  const { t } = useTranslation();
  const getLink = useNotesItemLink();

  return (
    <NoteCard
      icon={<FileTextIcon />}
      title={note.title}
      subtitle={t("notes.folder-view.note", "Note")}
      link={getLink({ type: "note", itemId: id })}
      action={<NoteItemCardMenu item={{ type: "note", id }} />}
    />
  );
}
