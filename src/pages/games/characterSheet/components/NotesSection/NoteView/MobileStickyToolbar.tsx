import { Editor } from "@tiptap/react";
import { useTranslation } from "react-i18next";

import { SecretsToolbarState } from "components/RichTextEditor";
import {
  MobileEditorControls,
  MobileNotesToolbar,
} from "components/RichTextEditor/toolbar";

import { useIsMobile } from "ui/hooks/useIsMobile";

import { useNotesStore } from "stores/notes.store";

import { NotePermissions } from "./useNotePermission";

export interface MobileStickyNoteToolbarProps {
  openNoteId: string;
  editor: Editor;
  permissions: NotePermissions;
  secrets?: SecretsToolbarState;
}

// A note's toolbar on a phone, riding on the keyboard while the note is being
// edited. The note's breadcrumbs and its own actions are at the top of the
// note, as on larger screens.
export function MobileStickyNoteToolbar(props: MobileStickyNoteToolbarProps) {
  const { openNoteId, editor, permissions, secrets } = props;

  const { t } = useTranslation();
  const uploadNoteImage = useNotesStore((store) => store.uploadNoteImage);

  const isMobile = useIsMobile();

  if (!isMobile || !permissions.canEdit) {
    return null;
  }
  return (
    <MobileNotesToolbar
      editor={editor}
      label={t("note.editor-toolbar.label", "Formatting")}
    >
      <MobileEditorControls
        editor={editor}
        upload={(file) => uploadNoteImage(openNoteId, file)}
        secrets={secrets}
      />
    </MobileNotesToolbar>
  );
}
