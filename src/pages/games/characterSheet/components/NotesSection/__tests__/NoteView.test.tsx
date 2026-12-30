import { act, render, screen, waitFor } from "@testing-library/react";
import type { Editor } from "@tiptap/react";
import { useEffect } from "react";
import { describe, expect, it, vi } from "vitest";

import type { RtcRichTextEditorProps } from "components/RichTextEditor/RtcRichTextEditor";
import { translate } from "components/worlds/categories/__tests__/fixtures";

import { useAdvancedFeatureToggles } from "hooks/advancedFeatures/advancedFeatures";

import { useNoteEditorsStore } from "stores/noteEditors.store";
import { useNotesStore } from "stores/notes.store";

import {
  ErrorNoun,
  ErrorReason,
  ErrorVerb,
  RepositoryError,
} from "repositories/errors/RepositoryErrors";

import type { RichTextContentStore } from "services/richTextContent.service";

import { NoteView } from "../NoteView";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
// Loaded through the notes store; jsdom cannot load audio.
vi.mock("lib/audio.lib", () => ({}));
vi.mock("react-i18next", async (original) => ({
  ...(await original<typeof import("react-i18next")>()),
  useTranslation: () => ({ t: translate }),
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameId: () => "game",
  useGameIdOptional: () => "game",
}));

const fakeEditor = { id: "editor" } as unknown as Editor;
// The live editor needs a room and a document; this one hands out a stand-in
// editor the way the real one hands out its own.
vi.mock("components/RichTextEditor", async (original) => ({
  ...(await original<typeof import("components/RichTextEditor")>()),
  RtcRichTextEditor: (props: RtcRichTextEditorProps) => {
    const { onEditor, getRolls } = props;
    useEffect(() => onEditor?.(fakeEditor), [onEditor]);
    return <p>{getRolls ? "Note editor with rolls" : "Note editor"}</p>;
  },
}));

function openNote(canEdit: boolean) {
  useNoteEditorsStore.setState({ editors: {} });
  useNotesStore.setState((store) => ({
    getNoteContent: () => Promise.resolve({ content: new Uint8Array() }),
    getNoteContentStore: () => ({}) as RichTextContentStore,
    noteState: {
      ...store.noteState,
      permissions: {
        journal: { canEdit, canDelete: canEdit, canChangePermissions: canEdit },
      },
    },
  }));
  return render(<NoteView openNoteId="journal" />);
}

describe("NoteView", () => {
  it("shows a message instead of crashing when the note cannot be read", async () => {
    useNotesStore.setState({
      getNoteContent: () =>
        Promise.reject(
          new RepositoryError(
            ErrorReason.Unknown,
            ErrorVerb.Read,
            ErrorNoun.Note,
            false,
          ),
        ),
    });

    render(<NoteView openNoteId="hidden" />);

    expect(
      await screen.findByText(/you may not have access to it/),
    ).toBeInTheDocument();
  });

  it("hands out the editor of a note this person can edit, until it closes", async () => {
    const { unmount } = openNote(true);

    await waitFor(() =>
      expect(useNoteEditorsStore.getState().editors).toEqual({
        journal: fakeEditor,
      }),
    );
    unmount();
    expect(useNoteEditorsStore.getState().editors).toEqual({});
  });

  it("hands out no editor for a note this person can only read", async () => {
    openNote(false);

    expect(await screen.findByText("Note editor")).toBeInTheDocument();
    expect(useNoteEditorsStore.getState().editors).toEqual({});
  });

  it("rolls from slash commands once their advanced feature is on", async () => {
    openNote(true);
    expect(await screen.findByText("Note editor")).toBeInTheDocument();

    act(() =>
      useAdvancedFeatureToggles.getState().updateToggle("slashCommands", true),
    );
    expect(screen.getByText("Note editor with rolls")).toBeInTheDocument();
  });
});
