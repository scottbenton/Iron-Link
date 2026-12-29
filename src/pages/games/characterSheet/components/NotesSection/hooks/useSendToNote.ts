import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { useSnackbar } from "providers/SnackbarProvider";

import { appendLogEntry } from "components/RichTextEditor/LogEntryNode/appendLogEntry";

import { useGamePermissions } from "pages/games/gamePageLayout/hooks/usePermissions";

import { useSetAnnouncement } from "stores/appState.store";
import { useGameStore } from "stores/game.store";
import { useNoteEditorsStore } from "stores/noteEditors.store";
import { onlyGuidesCanReadNote, useNotesStore } from "stores/notes.store";

/** A Game Log entry Send to Note can add to a note. */
export interface NoteEntry {
  /** Its log id, which the note's card holds. */
  id: string;
  guidesOnly: boolean;
  /** What the messages call it, such as "Face Danger". */
  name: string;
}

/**
 * Send to Note: adds a log entry's card to the end of the open note, through
 * the note's own editor, as a paste of a copied roll would. The card saves
 * with the note, so a failed save shows the note's own messages. A card that
 * goes in is announced, and `send` says so, for the button to show a check;
 * one that doesn't gets a toast saying why.
 */
export function useSendToNote() {
  const { t } = useTranslation();
  const { info, error } = useSnackbar();
  const announce = useSetAnnouncement();

  const noteId = useNotesStore((store) => {
    const item = store.openTabId ? store.noteTabItems[store.openTabId] : null;
    return item?.type === "note" ? item.itemId : undefined;
  });
  const note = useNotesStore((store) =>
    noteId ? store.noteState.notes[noteId] : undefined,
  );
  const canEdit = useNotesStore(
    (store) => !!noteId && !!store.noteState.permissions[noteId]?.canEdit,
  );
  const editor = useNoteEditorsStore((store) =>
    noteId ? store.editors[noteId] : undefined,
  );
  const { gameType } = useGamePermissions();
  const authorRole = useGameStore((store) =>
    note ? store.gamePlayers?.[note.creator]?.role : undefined,
  );

  // Whether the open note can take this entry: one this person can edit,
  // whose editor is on the page, and for a Guide-only entry one nobody but
  // Guides can read.
  const canSend = useCallback(
    (entry: Pick<NoteEntry, "guidesOnly">) =>
      !!noteId &&
      !!note &&
      canEdit &&
      !!editor &&
      (!entry.guidesOnly || onlyGuidesCanReadNote(note, gameType, authorRole)),
    [noteId, note, canEdit, editor, gameType, authorRole],
  );

  // Whether the entry's card went into the note.
  const send = useCallback(
    (entry: NoteEntry): boolean => {
      const names = { entry: entry.name, note: note?.title ?? "" };
      const failed = t(
        "game.log.send-to-note-failed",
        "{{entry}} couldn't be sent to {{note}}",
        names,
      );
      // The button's checks run again here, where the card goes in, with the
      // note's editor read afresh, as it may have been made again since this
      // render.
      const current = noteId
        ? useNoteEditorsStore.getState().editors[noteId]
        : undefined;
      if (!canSend(entry) || !current || current.isDestroyed) {
        error(failed);
        return false;
      }
      try {
        if (appendLogEntry(current, entry.id).wasAlreadyInNote) {
          info(
            t(
              "game.log.already-in-note",
              "{{entry}} is already in {{note}}",
              names,
            ),
          );
          return false;
        }
        announce(
          t("game.log.sent-to-note", "Sent {{entry}} to {{note}}", names),
        );
        return true;
      } catch (e) {
        console.error(e);
        error(failed);
        return false;
      }
    },
    [canSend, noteId, note, t, info, error, announce],
  );

  return { canSend, send };
}
