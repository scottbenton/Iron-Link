import FolderIcon from "@mui/icons-material/CreateNewFolder";
import DocumentIcon from "@mui/icons-material/NoteAdd";
import { Box, Button } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { EmptyState } from "components/Layout/EmptyState";

import { NameItemDialog } from "./NameItemDialog";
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
  const [creating, setCreating] = useState<"note" | "folder">();

  return (
    <>
      <EmptyState
        title={t("notes.your-notes-empty", "No notes yet")}
        message={t(
          "notes.your-notes-empty-description",
          "Keep your journal, session notes, and anything else for this game here.",
        )}
        action={
          canEdit && (
            <Box display="flex" flexWrap="wrap" justifyContent="center" gap={1}>
              <Button
                variant="contained"
                endIcon={<DocumentIcon />}
                onClick={() => setCreating("note")}
              >
                {t("notes.toolbar.create-note", "Create Note")}
              </Button>
              <Button
                variant="outlined"
                endIcon={<FolderIcon />}
                onClick={() => setCreating("folder")}
              >
                {t("notes.toolbar.create-folder", "Create Folder")}
              </Button>
            </Box>
          )
        }
        sx={{ py: 2 }}
      />
      {canEdit && (
        <NameItemDialog
          open={!!creating}
          itemLabel={
            creating === "folder"
              ? t("notes.folder", "Folder")
              : t("notes.note", "Note")
          }
          name=""
          onSave={(name) => {
            if (creating === "folder") {
              createFolder(name);
            } else {
              createNote(name);
            }
          }}
          onClose={() => setCreating(undefined)}
        />
      )}
    </>
  );
}
