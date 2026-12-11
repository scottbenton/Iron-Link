import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { translate } from "components/worlds/categories/__tests__/fixtures";

import { useAppState } from "stores/appState.store";
import { GamePermission } from "stores/game.store";
import { useNotesStore } from "stores/notes.store";

import { GameType } from "repositories/game.repository";
import { EditPermissions, ReadPermissions } from "repositories/shared.types";

import type { INoteFolder } from "services/noteFolders.service";

import { ShareDialog } from "../ShareDialog";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
// Loaded through the notes store; jsdom cannot load audio.
vi.mock("lib/audio.lib", () => ({}));
vi.mock("react-i18next", async (original) => ({
  ...(await original<typeof import("react-i18next")>()),
  useTranslation: () => ({ t: translate }),
}));
const session = vi.hoisted(() => ({
  uid: "author",
  gamePermission: "player",
}));
vi.mock("stores/auth.store", () => ({ useUID: () => session.uid }));
vi.mock("pages/games/gamePageLayout/hooks/usePermissions", () => ({
  useGamePermissions: () => ({
    gameType: GameType.Guided,
    gamePermission: session.gamePermission,
  }),
}));

const folder = (overrides: Partial<INoteFolder>) =>
  ({
    id: "folder",
    name: "Folder",
    creator: "author",
    parentFolderId: "root",
    isRootPlayerFolder: false,
    readPermissions: ReadPermissions.AllPlayers,
    editPermissions: EditPermissions.OnlyAuthor,
    ...overrides,
  }) as INoteFolder;

function renderDialog(
  readPermissions: ReadPermissions,
  editPermissions: EditPermissions,
) {
  useNotesStore.setState((store) => {
    store.folderState.folders = {
      root: folder({ id: "root", name: "Guide", parentFolderId: null }),
      folder: folder({ readPermissions, editPermissions }),
    };
  });
  render(
    <ShareDialog
      open
      onClose={vi.fn()}
      item={{ type: "folder", id: "folder" }}
    />,
  );
}

const group = (name: string) => screen.getByRole("radiogroup", { name });
const editOptions = ["Only You", "You and the Guide(s)", "All Players"];
const isDisabled = (element: HTMLElement) =>
  element.hasAttribute("disabled") ||
  element.getAttribute("aria-disabled") === "true";
const disabledOptions = (groupName: string, names: string[]) =>
  names.filter((name) =>
    isDisabled(within(group(groupName)).getByRole("radio", { name })),
  );
const disabledEditOptions = () => disabledOptions("Who can edit?", editOptions);

beforeEach(() => {
  useNotesStore.getState().reset();
  session.uid = "author";
  session.gamePermission = GamePermission.Player;
});

describe("ShareDialog", () => {
  it("keeps editing by the author and Guides available in a Guide folder", () => {
    renderDialog(ReadPermissions.OnlyGuides, EditPermissions.OnlyGuides);
    expect(disabledEditOptions()).toEqual(["All Players"]);
  });

  it("limits editing to the readers each view setting names", async () => {
    const user = userEvent.setup();
    renderDialog(ReadPermissions.AllPlayers, EditPermissions.AllPlayers);
    expect(disabledEditOptions()).toEqual([]);

    await user.click(
      within(group("Who can view?")).getByRole("radio", {
        name: "You and the Guide(s)",
      }),
    );
    expect(disabledEditOptions()).toEqual(["All Players"]);
    expect(
      within(group("Who can edit?")).getByRole("radio", { name: "Only You" }),
    ).toBeChecked();
    // The narrowing is said out loud, and the group says why options are off.
    expect(useAppState.getState().announcement).toBe(
      "Who can edit changed to Only You",
    );
    expect(group("Who can edit?")).toHaveAccessibleDescription(
      /let someone edit what they cannot view/,
    );

    await user.click(
      within(group("Who can view?")).getByRole("radio", { name: "Only You" }),
    );
    expect(disabledEditOptions()).toEqual([
      "You and the Guide(s)",
      "All Players",
    ]);
  });

  it("offers another Guide the Guides' audiences on an item kept for the Guides", async () => {
    const user = userEvent.setup();
    session.uid = "other-guide";
    session.gamePermission = GamePermission.Guide;
    renderDialog(ReadPermissions.OnlyGuides, EditPermissions.OnlyGuides);

    const audiences = [
      "Only the Guide(s)",
      "The Author and the Guide(s)",
      "All Players",
    ];
    for (const name of audiences) {
      expect(
        within(group("Who can view?")).getByRole("radio", { name }),
      ).toBeInTheDocument();
    }
    expect(
      within(group("Who can view?")).queryByRole("radio", { name: "Only You" }),
    ).toBeNull();
    expect(
      within(group("Who can view?")).getByRole("radio", {
        name: "Only the Guide(s)",
      }),
    ).toBeChecked();

    await user.click(
      within(group("Who can view?")).getByRole("radio", {
        name: "All Players",
      }),
    );
    expect(disabledOptions("Who can edit?", audiences)).toEqual([]);
  });

  it("shows the author who is a Guide their item kept for the Guides", async () => {
    const user = userEvent.setup();
    session.gamePermission = GamePermission.Guide;
    renderDialog(ReadPermissions.OnlyGuides, EditPermissions.OnlyGuides);
    expect(
      within(group("Who can edit?")).getByRole("radio", {
        name: "Only the Guide(s)",
      }),
    ).toBeChecked();
    expect(
      disabledOptions("Who can edit?", [
        "Only You",
        "Only the Guide(s)",
        "You and the Guide(s)",
        "All Players",
      ]),
    ).toEqual(["All Players"]);

    await user.click(
      within(group("Who can view?")).getByRole("radio", { name: "Only You" }),
    );
    expect(
      disabledOptions("Who can edit?", [
        "Only the Guide(s)",
        "You and the Guide(s)",
        "All Players",
      ]),
    ).toHaveLength(3);
  });
});
