import { Editor } from "@tiptap/react";
import { useTranslation } from "react-i18next";

import { SecretsToolbarState } from "components/RichTextEditor";

import { useIsMobile } from "ui/hooks/useIsMobile";

import { NoteToolbar } from "../Layout";
import { useNoteItemActions } from "../NoteItemActions";
import { MobileStickyNoteToolbar } from "./MobileStickyToolbar";
import { NoteActionsMenu } from "./NoteActionsMenu";
import { NoteViewToolbar } from "./NoteViewToolbar";

export interface NoteToolbarsProps {
  openNoteId: string;
  editor: Editor;
  canEdit: boolean;
  secrets?: SecretsToolbarState;
}

// The note's breadcrumbs and toolbar. On a larger screen the strip holds the
// editing controls and the note's actions; on a phone the actions menu ends
// the breadcrumbs' row, and the editing controls follow in a row of their
// own. The actions' dialogs sit outside both toolbars, so their fields keep
// their own arrow keys.
export function NoteToolbars(props: NoteToolbarsProps) {
  const { openNoteId, editor, canEdit, secrets } = props;
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const { actions, dialogs } = useNoteItemActions({
    type: "note",
    id: openNoteId,
  });
  const hasActions = actions.length > 0;

  let strip;
  if (!isMobile && (canEdit || hasActions)) {
    strip = (
      <NoteViewToolbar
        editor={editor}
        openNoteId={openNoteId}
        canEdit={canEdit}
        actions={actions}
        secrets={secrets}
      />
    );
  }

  return (
    <>
      <NoteToolbar
        label={t("notes.toolbar.note-label", "Note toolbar")}
        // On a phone the toolbar scrolls away with the text.
        noRule={isMobile}
        end={
          isMobile &&
          hasActions && <NoteActionsMenu actions={actions} standalone />
        }
      >
        {strip}
      </NoteToolbar>
      <MobileStickyNoteToolbar
        editor={editor}
        openNoteId={openNoteId}
        canEdit={canEdit}
        secrets={secrets}
      />
      {dialogs}
    </>
  );
}
