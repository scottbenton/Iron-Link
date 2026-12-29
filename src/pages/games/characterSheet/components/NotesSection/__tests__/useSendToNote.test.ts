/**
 * Send to Note: which open note can take a log entry, and adding the entry's
 * card to it, once, with one message saying what happened: an announcement
 * when it goes in, which the button pairs with a check, and a toast when it
 * doesn't.
 */
import { act, renderHook } from "@testing-library/react";
import { Editor } from "@tiptap/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { defaultExtensions } from "components/RichTextEditor/rtcExtensions";

import { toast } from "ui/components/Toast";

import { useAppState } from "stores/appState.store";
import { useGameStore } from "stores/game.store";
import { useNoteEditorsStore } from "stores/noteEditors.store";
import { useNotesStore } from "stores/notes.store";

import { GameType } from "repositories/game.repository";
import { EditPermissions, ReadPermissions } from "repositories/shared.types";

import { GamePlayerRole, IGame } from "services/game.service";
import { INote } from "services/notes.service";

import { useSendToNote } from "../hooks/useSendToNote";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("ui/components/Toast", async (importOriginal) => {
  const actual = await importOriginal<typeof import("ui/components/Toast")>();
  return {
    ...actual,
    toast: {
      ...actual.toast,
      info: vi.fn(),
      success: vi.fn(),
      warning: vi.fn(),
      error: vi.fn(),
    },
  };
});

const roll = { id: "roll-1", guidesOnly: false, name: "Face Danger" };
const guideOnlyRoll = { id: "roll-2", guidesOnly: true, name: "Pay the Price" };

let editor: Editor;

function cards() {
  return (editor.getJSON().content ?? [])
    .filter((node) => node.type === "logEntryNode")
    .map((node) => node.attrs?.logId);
}

function openNote(
  note: Partial<INote> = {},
  options: { type?: "note" | "folder"; canEdit?: boolean } = {},
) {
  const { type = "note", canEdit = true } = options;
  // In act, since hooks rendered earlier in a test re-render with the store.
  act(() =>
    useNotesStore.setState((store) => ({
      openTabId: "tab",
      noteTabItems: { tab: { type, itemId: "journal" } },
      noteState: {
        ...store.noteState,
        notes: {
          journal: {
            title: "Journal",
            order: 1,
            creator: "guide",
            parentFolderId: "folder",
            readPermissions: ReadPermissions.OnlyAuthor,
            editPermissions: EditPermissions.OnlyAuthor,
            ...note,
          },
        },
        permissions: {
          journal: {
            canEdit,
            canDelete: canEdit,
            canChangePermissions: canEdit,
          },
        },
      },
    })),
  );
}

function renderSend() {
  return renderHook(() => useSendToNote());
}

function announcement() {
  return useAppState.getState().announcement;
}

beforeEach(() => {
  vi.clearAllMocks();
  useAppState.setState({ announcement: null });
  editor = new Editor({
    extensions: defaultExtensions,
    content: "<p>Into the storm.</p>",
  });
  useNoteEditorsStore.setState({ editors: { journal: editor } });
  useGameStore.setState({
    game: { gameType: GameType.Guided } as IGame,
    gamePlayers: {
      guide: { role: GamePlayerRole.Guide } as never,
      player: { role: GamePlayerRole.Player } as never,
    },
  });
  openNote();
});

afterEach(() => {
  editor.destroy();
});

describe("useSendToNote", () => {
  it("can send to the open note when it can take the entry", () => {
    const { result } = renderSend();
    expect(result.current.canSend(roll)).toBe(true);
  });

  it("can't send with a folder open, a note this person can't edit, or no editor", () => {
    openNote({}, { type: "folder" });
    expect(renderSend().result.current.canSend(roll)).toBe(false);

    openNote({}, { canEdit: false });
    expect(renderSend().result.current.canSend(roll)).toBe(false);

    openNote();
    act(() => useNoteEditorsStore.setState({ editors: {} }));
    expect(renderSend().result.current.canSend(roll)).toBe(false);
  });

  it("sends a Guide-only entry only to notes nobody but Guides can read", () => {
    openNote({ readPermissions: ReadPermissions.AllPlayers });
    expect(renderSend().result.current.canSend(guideOnlyRoll)).toBe(false);
    expect(renderSend().result.current.canSend(roll)).toBe(true);

    openNote({ readPermissions: ReadPermissions.OnlyGuides });
    expect(renderSend().result.current.canSend(guideOnlyRoll)).toBe(true);
  });

  it("adds the entry's card to the end of the note and announces it, with no toast", () => {
    const { result } = renderSend();
    let sent: boolean | undefined;
    act(() => {
      sent = result.current.send(roll);
    });

    expect(cards()).toEqual(["roll-1"]);
    expect(sent).toBe(true);
    expect(announcement()).toBe("Sent Face Danger to Journal");
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("adds no second card for an entry already in the note, and says so in a toast", () => {
    const { result } = renderSend();
    act(() => {
      result.current.send(roll);
    });
    let sent: boolean | undefined;
    act(() => {
      sent = result.current.send(roll);
    });

    expect(cards()).toEqual(["roll-1"]);
    expect(sent).toBe(false);
    expect(toast.info).toHaveBeenCalledWith(
      "Face Danger is already in Journal",
      expect.anything(),
    );
  });

  it("refuses a Guide-only entry for a note players can read, where the card would go in", () => {
    openNote({ readPermissions: ReadPermissions.AllPlayers });
    const { result } = renderSend();
    let sent: boolean | undefined;
    act(() => {
      sent = result.current.send(guideOnlyRoll);
    });

    expect(cards()).toEqual([]);
    expect(sent).toBe(false);
    expect(announcement()).toBeNull();
    expect(toast.error).toHaveBeenCalledWith(
      "Pay the Price couldn't be sent to Journal",
      expect.anything(),
    );
  });

  it("sends through the note's editor in use, even one made after this render", () => {
    const { result } = renderSend();
    const { send } = result.current;
    const remade = new Editor({
      extensions: defaultExtensions,
      content: "<p>Into the storm.</p>",
    });
    act(() => useNoteEditorsStore.setState({ editors: { journal: remade } }));
    act(() => send(roll));

    expect(
      (remade.getJSON().content ?? []).some(
        (node) => node.type === "logEntryNode",
      ),
    ).toBe(true);
    expect(cards()).toEqual([]);
    expect(announcement()).toBe("Sent Face Danger to Journal");
    remade.destroy();
  });

  it("says the entry couldn't be sent when the note's editor has gone", () => {
    const { result } = renderSend();
    editor.destroy();
    let sent: boolean | undefined;
    act(() => {
      sent = result.current.send(roll);
    });

    expect(sent).toBe(false);
    expect(toast.error).toHaveBeenCalledWith(
      "Face Danger couldn't be sent to Journal",
      expect.anything(),
    );
  });
});
