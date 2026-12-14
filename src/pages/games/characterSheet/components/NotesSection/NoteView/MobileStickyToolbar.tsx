import { Editor } from "@tiptap/react";
import { useTranslation } from "react-i18next";

import { SecretsToolbarState } from "components/RichTextEditor";
import {
  MobileEditorControls,
  MobileNotesToolbar,
} from "components/RichTextEditor/toolbar";

import { useIsMobile } from "ui/hooks/useIsMobile";

import { useNotesStore } from "stores/notes.store";

export interface MobileStickyNoteToolbarProps {
  openNoteId: string;
  editor: Editor;
  canEdit: boolean;
  secrets?: SecretsToolbarState;
}

// A note's editing toolbar on a phone, under the note's breadcrumbs and its
// own actions, pinned to the top of the note while the note is being edited.
export function MobileStickyNoteToolbar(props: MobileStickyNoteToolbarProps) {
  const { openNoteId, editor, canEdit, secrets } = props;

  const { t } = useTranslation();
  const uploadNoteImage = useNotesStore((store) => store.uploadNoteImage);

  const isMobile = useIsMobile();

  if (!isMobile || !canEdit) {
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
