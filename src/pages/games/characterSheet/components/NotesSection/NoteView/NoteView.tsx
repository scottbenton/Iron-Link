import type { Editor as TTEditor } from "@tiptap/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useSnackbar } from "providers/SnackbarProvider";

import {
  RichTextToolbarProps,
  RtcRichTextEditor,
} from "components/RichTextEditor";

import { useIsMobile } from "ui/hooks/useIsMobile";
import { EmptyState } from "ui/layout/EmptyState";
import { Box } from "ui/primitives";

import { useGameId } from "pages/games/gamePageLayout/hooks/useGameId";
import { useGamePermissions } from "pages/games/gamePageLayout/hooks/usePermissions";

import { useAdvancedFeatureToggle } from "hooks/advancedFeatures/advancedFeatures";

import { useNoteEditorsStore } from "stores/noteEditors.store";
import { useNotesStore } from "stores/notes.store";

import { useNoteRolls } from "../hooks/useNoteRolls";
import { NoteScroller } from "./NoteScroller";
import { NoteToolbars } from "./NoteToolbars";
import { getNoteSecretsConfig } from "./noteSecrets";
import { useNotePermission } from "./useNotePermission";

export interface NoteViewProps {
  openNoteId: string;
}

export function NoteView(props: NoteViewProps) {
  const { openNoteId } = props;
  const { t } = useTranslation();

  const gameId = useGameId();
  const { error: showError } = useSnackbar();
  const title = useNotesStore(
    (store) => store.noteState.notes[openNoteId]?.title,
  );
  const saveErrorMessage = t(
    "notes.save-error",
    "This note couldn't be saved. Your changes are kept here, and saving will be tried again shortly.",
  );
  const onSaveError = useCallback(
    () => showError(saveErrorMessage),
    [showError, saveErrorMessage],
  );
  const getNoteContentStore = useNotesStore(
    (store) => store.getNoteContentStore,
  );

  const [noteContent, setNoteContent] = useState<Uint8Array | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const getNoteContent = useNotesStore((store) => store.getNoteContent);
  useEffect(() => {
    let isMounted = true;

    setLoading(true);
    setError(false);
    getNoteContent(openNoteId)
      .then((noteContent) => {
        if (isMounted) {
          setNoteContent(noteContent.content);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setError(true);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [openNoteId, getNoteContent]);

  const notePermissions = useNotePermission(openNoteId);
  const uploadNoteImage = useNotesStore((store) => store.uploadNoteImage);
  const uploadImage = useCallback(
    (file: File) => uploadNoteImage(openNoteId, file),
    [uploadNoteImage, openNoteId],
  );

  const contentStore = useMemo(
    () => getNoteContentStore(openNoteId),
    [getNoteContentStore, openNoteId],
  );

  const slashCommands = useAdvancedFeatureToggle("slashCommands");
  const getRolls = useNoteRolls(openNoteId);

  // Send to Note adds rolls through this editor, so only one that can save.
  const setNoteEditor = useNoteEditorsStore((store) => store.setEditor);
  const clearNoteEditor = useNoteEditorsStore((store) => store.clearEditor);
  const shareEditor = useCallback(
    (editor: TTEditor) => {
      setNoteEditor(openNoteId, editor);
      return () => clearNoteEditor(openNoteId, editor);
    },
    [setNoteEditor, clearNoteEditor, openNoteId],
  );

  const isMobile = useIsMobile();

  const { gameType, gamePermission } = useGamePermissions();
  const readPermissions = useNotesStore(
    (store) => store.noteState.notes[openNoteId]?.readPermissions,
  );
  const secrets = useMemo(
    () =>
      getNoteSecretsConfig({
        gameId,
        noteId: openNoteId,
        gameType,
        gamePermission,
        readPermissions,
      }),
    [gameId, openNoteId, gameType, gamePermission, readPermissions],
  );

  // Stable, so the toolbar isn't remounted while a click is under way.
  const canEdit = notePermissions.canEdit;
  const Toolbar = useCallback(
    ({ editor, secrets }: RichTextToolbarProps) => (
      <NoteToolbars
        editor={editor}
        openNoteId={openNoteId}
        canEdit={canEdit}
        secrets={secrets}
      />
    ),
    [canEdit, openNoteId],
  );

  if (error) {
    // An unreadable note returns no row, the same as a deleted one.
    return (
      <EmptyState
        message={t(
          "notes.load-error",
          "This note could not be opened. It may have been deleted, or you may not have access to it.",
        )}
      />
    );
  }

  if (!noteContent || loading) {
    return <></>;
  }

  // On a larger screen the text scrolls under its toolbar, which holds the
  // editing controls; on a phone those have a bar of their own, so the toolbar
  // scrolls away with the text.
  return (
    <NoteScroller scrollsToolbar={isMobile}>
      {/* The breadcrumb shows the title; this makes it the tab's heading. */}
      <Box as="h3" srOnly>
        {title}
      </Box>
      <RtcRichTextEditor
        id={openNoteId}
        label={title}
        roomPrefix={`notes-${gameId}-`}
        roomKeySource={{ noteId: openNoteId }}
        secrets={secrets}
        Toolbar={Toolbar}
        initialValue={noteContent}
        inset
        fill={isMobile}
        uploadImage={uploadImage}
        rollTip
        getRolls={slashCommands ? getRolls : undefined}
        onSaveError={onSaveError}
        contentStore={
          loading || !notePermissions.canEdit ? undefined : contentStore
        }
        onEditor={notePermissions.canEdit ? shareEditor : undefined}
      />
    </NoteScroller>
  );
}
