import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { FilePlusIcon, FolderPlusIcon } from "ui/icons";
import { EmptyState } from "ui/layout/EmptyState";

import { NameItemDialog } from "../NoteItemActions";
import { useCreateFolderItems } from "./useCreateFolderItems";

export interface YourNotesEmptyStateProps {
  folderId: string;
  canEdit: boolean;
}

// Shown in the viewer's own root folder while it holds nothing, so a new game
// says where the journal goes and offers the same create actions as the
// toolbar.
export function YourNotesEmptyState(props: YourNotesEmptyStateProps) {
  const { folderId, canEdit } = props;
  const { t } = useTranslation();

  const { createFolder, createNote } = useCreateFolderItems(folderId);
  const [creating, setCreating] = useState<"note" | "folder" | null>(null);

  return (
    <>
      <EmptyState
        size="sm"
        title={t("notes.your-notes-empty", "No notes yet")}
        message={t(
          "notes.your-notes-empty-description",
          "Keep your journal, session notes, and anything else for this game here.",
        )}
        action={
          canEdit && (
            <Button
              variant="primary"
              startIcon={<FilePlusIcon />}
              onClick={() => setCreating("note")}
            >
              {t("notes.toolbar.create-note", "Create Note")}
            </Button>
          )
        }
        secondaryAction={
          canEdit && (
            <Button
              variant="outline"
              startIcon={<FolderPlusIcon />}
              onClick={() => setCreating("folder")}
            >
              {t("notes.toolbar.create-folder", "Create Folder")}
            </Button>
          )
        }
      />
      {creating && (
        <NameItemDialog
          open
          itemLabel={
            creating === "folder"
              ? t("notes.folder", "Folder")
              : t("notes.note", "Note")
          }
          name=""
          onSave={(name) =>
            creating === "folder" ? createFolder(name) : createNote(name)
          }
          onClose={() => setCreating(null)}
        />
      )}
    </>
  );
}
