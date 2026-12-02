import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { translate } from "components/worlds/categories/__tests__/fixtures";

import { useNotesStore } from "stores/notes.store";

import type { INoteFolder } from "services/noteFolders.service";
import type { INote } from "services/notes.service";

import { FolderView } from "../FolderView";

const context = vi.hoisted(() => ({
  showWorldItem: true,
  worldId: undefined as string | undefined,
}));
vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("react-i18next", async (original) => ({
  ...(await original<typeof import("react-i18next")>()),
  useTranslation: () => ({ t: translate }),
}));
vi.mock("stores/auth.store", () => ({ useUID: () => "reader" }));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameId: () => "game-a",
}));
vi.mock("../../hooks/useGameWorld", () => ({
  useGameWorldId: () => context.worldId,
  useShowWorldItem: () => context.showWorldItem,
}));
vi.mock("../GameWorldSection", () => ({ GameWorldSection: () => null }));

const createNote = vi.fn(() => Promise.resolve("note-a"));

beforeEach(() => {
  context.showWorldItem = true;
  context.worldId = undefined;
  createNote.mockClear();
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  useNotesStore.getState().reset();
  useNotesStore.setState({
    createNote,
    folderState: {
      loading: false,
      permissions: {
        root: { canChangePermissions: false, canEdit: true, canDelete: false },
      },
      folders: {
        root: {
          id: "root",
          creator: "reader",
          parentFolderId: "game-a",
          isRootPlayerFolder: true,
        } as INoteFolder,
      },
    },
  });
});

describe("The viewer's own notes folder", () => {
  it("titles both sections while empty and creates a note from the empty state", async () => {
    const user = userEvent.setup();
    render(<FolderView folderId="root" />);

    screen.getByRole("heading", { level: 3, name: "Your notes" });
    screen.getByText("No notes yet");
    const world = screen.getByRole("region", { name: "World" });
    within(world).getByRole("button", { name: "Link a World" });

    await user.click(screen.getByRole("button", { name: "Create Note" }));
    await user.type(screen.getByRole("textbox", { name: "Name" }), "Journal");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(createNote).toHaveBeenCalledWith(
      "game-a",
      "reader",
      "root",
      "Journal",
      expect.any(Number),
    );
  });

  it("puts notes shared with the viewer between their notes and the world", () => {
    useNotesStore.setState({
      noteState: {
        loading: false,
        permissions: {},
        notes: {
          handout: {
            title: "Handout",
            parentFolderId: "guide-root",
            order: 1,
          } as INote,
        },
      },
    });
    render(<FolderView folderId="root" />);

    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual(["Your notes", "Shared with you", "World"]);
  });

  it("leaves out the world section for players without a world", () => {
    context.showWorldItem = false;
    render(<FolderView folderId="root" />);

    screen.getByRole("heading", { level: 3, name: "Your notes" });
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });
});
