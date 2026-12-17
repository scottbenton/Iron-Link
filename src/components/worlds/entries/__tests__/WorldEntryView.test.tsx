import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  type WorldNavigation,
  getWorldViewPath,
} from "components/worlds/worldNavigation";

import { ConfirmProvider } from "ui/components/ConfirmDialog";

import { IconColors } from "types/Icon.type";

import { useAppState } from "stores/appState.store";
import { useWorldStore } from "stores/world.store";
import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";
import { useWorldEntryLayoutStore } from "stores/worldEntryLayout.store";
import { useWorldOraclesStore } from "stores/worldOracles.store";

import { catalogOf, oracle } from "lib/__tests__/worldOracleFixtures";
import { createWorldFieldConfiguration } from "lib/worldFieldConfiguration";

import { RichTextContentRepository } from "repositories/richTextContent.repository";
import { EditPermissions, ReadPermissions } from "repositories/shared.types";

import type { RichTextContentStore } from "services/richTextContent.service";
import {
  IWorldEntry,
  WorldEntriesService,
} from "services/worldEntries.service";
import { WorldEntryFieldValuesService } from "services/worldEntryFieldValues.service";

import {
  category,
  field,
  linkedEntry,
  translate,
} from "../../categories/__tests__/fixtures";
import { WorldEntryActions } from "../WorldEntryActions";
import { WorldEntryView } from "../WorldEntryView";
import { worldEntry } from "./fixtures";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("stores/auth.store", () => ({ useUID: () => "author" }));
// jsdom has no canvas; the crop dialog only needs the editor to mount.
vi.mock("react-avatar-editor", () => ({ default: () => null }));
vi.mock("react-i18next", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-i18next")>()),
  useTranslation: () => ({ t: translate }),
}));

// The collaborative editor needs WebRTC; the stand-in shows what it was given.
vi.mock("components/RichTextEditor", () => ({
  RtcRichTextEditor: ({
    id,
    roomPrefix,
    initialValue,
    contentStore,
  }: {
    id: string;
    roomPrefix: string;
    initialValue: Uint8Array;
    contentStore?: RichTextContentStore;
  }) => (
    <div data-testid="rich-text">
      {`${roomPrefix}-${id}: ${initialValue.length} bytes`}
      {contentStore && (
        <button
          onClick={() =>
            contentStore.write(new Uint8Array([7, 8]), "text", "v1")
          }
        >
          Save document
        </button>
      )}
    </div>
  ),
}));

const PEOPLE = "people";

beforeEach(() => {
  vi.restoreAllMocks();
  useWorldEntriesStore.getState().reset();
  useWorldEntryLayoutStore.setState({
    layouts: {},
    expanded: {},
    closedCards: {},
  });
  useWorldCategoriesStore.setState({ fieldDefinitions: {}, categories: {} });
  useWorldStore.setState({ isGuided: true });
  vi.spyOn(WorldEntriesService, "getWorldEntryNotesContent").mockResolvedValue({
    content: new Uint8Array(),
  });
});

function loadEntries(
  entries: IWorldEntry[],
  permissions: Partial<
    Record<
      string,
      { canEdit: boolean; canDelete: boolean; canChangePermissions: boolean }
    >
  > = {},
) {
  useWorldEntriesStore.setState((store) => {
    store.entryState.loading = false;
    store.entryState.entries = Object.fromEntries(
      entries.map((item) => [item.id, item]),
    );
    store.entryState.permissions = Object.fromEntries(
      entries.map((item) => [
        item.id,
        permissions[item.id] ?? {
          canEdit: true,
          canDelete: true,
          canChangePermissions: true,
        },
      ]),
    );
  });
}

function renderView(
  entryId = "entry-1",
  viewCategory = category,
  section?: "places",
) {
  const navigate = vi.fn();
  const navigation: WorldNavigation = {
    view: { type: "entry", categoryId: category.id, entryId, section },
    getLinkProps: (view) => ({
      href: getWorldViewPath(category.worldId, view),
    }),
    navigate,
  };
  render(
    <MemoryRouter>
      <ConfirmProvider>
        <WorldEntryView
          category={viewCategory}
          entryId={entryId}
          navigation={navigation}
        />
      </ConfirmProvider>
    </MemoryRouter>,
  );
  return navigate;
}

function renderActions(
  variant: "header" | "card",
  { canShare = true, canMove = false, canDelete = true } = {},
) {
  const onDeleted = vi.fn();
  render(
    <ConfirmProvider>
      <WorldEntryActions
        entry={useWorldEntriesStore.getState().entryState.entries["entry-1"]}
        variant={variant}
        categoryName="Locations"
        canShare={canShare}
        canMove={canMove}
        canDelete={canDelete}
        onDeleted={onDeleted}
        onError={vi.fn()}
      />
    </ConfirmProvider>,
  );
  return onDeleted;
}

describe("WorldEntryActions", () => {
  it("names the visible entries that link here before deleting, then returns to the list", async () => {
    const user = userEvent.setup();
    const home = linkedEntry(category.id, {
      id: "home",
      categoryId: PEOPLE,
    });
    const notes = field({ id: "notes", categoryId: PEOPLE });
    useWorldCategoriesStore.setState({ fieldDefinitions: { home, notes } });
    loadEntries([
      worldEntry(),
      worldEntry({ id: "kell", categoryId: PEOPLE, name: "Kell" }),
      worldEntry({ id: "ash", categoryId: PEOPLE, name: "Ash" }),
      worldEntry({ id: "bram", categoryId: PEOPLE, name: "Bram" }),
    ]);
    useWorldEntriesStore.setState((store) => {
      const value = (
        entryId: string,
        fieldDefinitionId: string,
        v: string,
      ) => ({
        entryId,
        fieldDefinitionId,
        worldId: category.worldId,
        gmOnly: false,
        value: v,
      });
      store.fieldValueState.valuesByEntry = {
        kell: { home: value("kell", "home", "entry-1") },
        ash: { home: value("ash", "home", "entry-1") },
        bram: { notes: value("bram", "notes", "entry-1") },
        hidden: { home: value("hidden", "home", "entry-1") },
      };
    });
    const remove = vi
      .spyOn(WorldEntriesService, "deleteWorldEntry")
      .mockResolvedValue();
    const removeFiles = vi
      .spyOn(WorldEntriesService, "deleteWorldEntryFiles")
      .mockResolvedValue();
    const onDeleted = renderActions("header");

    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(await screen.findByRole("menuitem", { name: "Delete" }));
    expect(
      await screen.findByText(
        'Delete "Hollowmere"? Hollowmere is linked from 2 entries: Ash, Kell. Those links will be removed. This cannot be undone.',
      ),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(onDeleted).toHaveBeenCalled());
    expect(remove).toHaveBeenCalledWith("entry-1");
    expect(removeFiles).toHaveBeenCalledWith(category.worldId, "entry-1");
    // Files go first: storage access is checked against the entry row.
    expect(removeFiles.mock.invocationCallOrder[0]).toBeLessThan(
      remove.mock.invocationCallOrder[0],
    );
  });

  it("sets who can see the entry from the header", async () => {
    const user = userEvent.setup();
    const update = vi
      .spyOn(WorldEntriesService, "updateWorldEntry")
      .mockResolvedValue();
    loadEntries([
      worldEntry({
        readPermissions: ReadPermissions.OnlyGuides,
        editPermissions: EditPermissions.OnlyGuides,
      }),
    ]);
    renderView();
    await user.click(
      screen.getByRole("button", { name: "Visible to: Guides only" }),
    );
    const options = (await screen.findAllByRole("menuitemradio")).map(
      (item) => item.textContent,
    );
    expect(options).toEqual(["Guides only", "Everyone"]);
    expect(
      await screen.findByRole("menuitemradio", { name: "Guides only" }),
    ).toBeChecked();
    await user.click(
      await screen.findByRole("menuitemradio", { name: "Everyone" }),
    );
    expect(update).toHaveBeenCalledWith("entry-1", {
      readPermissions: ReadPermissions.AllPlayers,
      editPermissions: EditPermissions.AllPlayers,
    });
  });

  it("puts every action in one menu on a card", async () => {
    const user = userEvent.setup();
    loadEntries([worldEntry()]);
    renderActions("card");
    expect(
      screen.queryByRole("button", { name: /Visible to/ }),
    ).not.toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Hollowmere actions" }),
    );
    expect(
      await screen.findByRole("menuitemradio", { name: "Guides only" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("menuitemradio", { name: "Everyone" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("menuitem", { name: "Delete" }),
    ).toBeInTheDocument();
  });
});

describe("Move to", () => {
  const places = () => [
    worldEntry({ id: "region", name: "The North" }),
    worldEntry({ parentEntryId: "region" }),
    worldEntry({ id: "inn", name: "The Inn", parentEntryId: "entry-1" }),
    worldEntry({ id: "south", name: "The South" }),
    worldEntry({ id: "elsewhere", name: "Kell", categoryId: PEOPLE }),
  ];

  it("offers only valid parents and moves the entry", async () => {
    const user = userEvent.setup();
    const move = vi
      .spyOn(WorldEntriesService, "setWorldEntryParent")
      .mockResolvedValue();
    loadEntries(places());
    renderActions("header", { canMove: true });
    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(await screen.findByRole("menuitem", { name: "Move to" }));
    const dialog = await screen.findByRole("dialog", {
      name: "Move Hollowmere",
    });
    const item = (name: string) =>
      within(dialog).getByRole("treeitem", { name: new RegExp(`^${name}`) });
    expect(item("The North")).toHaveAttribute("aria-selected", "true");
    expect(item("Hollowmere")).toHaveAttribute("aria-disabled", "true");
    expect(item("The Inn")).toHaveAttribute("aria-disabled", "true");
    expect(within(dialog).queryByText("Kell")).not.toBeInTheDocument();
    const save = within(dialog).getByRole("button", { name: "Move" });
    expect(save).toBeDisabled();

    await user.click(within(dialog).getByText("The South"));
    await user.click(save);
    expect(move).toHaveBeenCalledWith("entry-1", "south");
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  });

  it("moves an entry to the top of its category", async () => {
    const user = userEvent.setup();
    const move = vi
      .spyOn(WorldEntriesService, "setWorldEntryParent")
      .mockResolvedValue();
    loadEntries(places());
    renderActions("card", { canMove: true });
    await user.click(
      screen.getByRole("button", { name: "Hollowmere actions" }),
    );
    await user.click(await screen.findByRole("menuitem", { name: "Move to" }));
    await user.click(await screen.findByText("Top of Locations"));
    await user.click(screen.getByRole("button", { name: "Move" }));
    expect(move).toHaveBeenCalledWith("entry-1", null);
  });

  it("keeps the dialog open when the move is refused", async () => {
    const user = userEvent.setup();
    vi.spyOn(WorldEntriesService, "setWorldEntryParent").mockRejectedValue(
      new Error("refused"),
    );
    loadEntries(places());
    renderActions("header", { canMove: true });
    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(await screen.findByRole("menuitem", { name: "Move to" }));
    await user.click(await screen.findByText("The South"));
    const save = screen.getByRole("button", { name: "Move" });
    await user.click(save);
    await waitFor(() => expect(save).toBeEnabled());
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("is not offered where the entry cannot move", async () => {
    const user = userEvent.setup();
    loadEntries([worldEntry()]);
    renderActions("header");
    await user.click(screen.getByRole("button", { name: "More" }));
    expect(
      screen.queryByRole("menuitem", { name: "Move to" }),
    ).not.toBeInTheDocument();
  });
});

describe("entry images", () => {
  function renderStrip() {
    render(
      <ConfirmProvider>
        <WorldEntryActions
          entry={useWorldEntriesStore.getState().entryState.entries["entry-1"]}
          categoryName="Locations"
          canShare={false}
          canEdit
          canDelete={false}
          onDeleted={vi.fn()}
          onError={vi.fn()}
        />
      </ConfirmProvider>,
    );
  }

  it("uploads a portrait and removes the one it replaces", async () => {
    const user = userEvent.setup();
    loadEntries([worldEntry({ imageFilename: "old.png" })]);
    const upload = vi
      .spyOn(WorldEntriesService, "uploadWorldEntryImage")
      .mockResolvedValue({ filename: "new.png", url: "https://x/new.png" });
    const update = vi
      .spyOn(WorldEntriesService, "updateWorldEntry")
      .mockResolvedValue();
    const removeImage = vi
      .spyOn(WorldEntriesService, "deleteWorldEntryImage")
      .mockResolvedValue();
    renderStrip();
    await user.click(screen.getByRole("button", { name: "More" }));
    expect(
      await screen.findByRole("menuitem", { name: "Change image" }),
    ).toBeInTheDocument();
    const file = new File(["png"], "map.png", { type: "image/png" });
    await user.upload(screen.getByTestId("world-entry-image-input"), file);
    // Nothing uploads until the crop is saved.
    const dialog = await screen.findByRole("dialog", { name: "Crop image" });
    expect(upload).not.toHaveBeenCalled();
    await user.click(within(dialog).getByRole("button", { name: "Zoom in" }));
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(removeImage).toHaveBeenCalledWith(
        category.worldId,
        "entry-1",
        "old.png",
      ),
    );
    expect(upload).toHaveBeenCalledWith(category.worldId, "entry-1", file);
    expect(update).toHaveBeenCalledWith("entry-1", {
      imageFilename: "new.png",
      imageCrop: { position: { x: 0.5, y: 0.5 }, scale: 1.1 },
    });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("crops the stored portrait without uploading it again", async () => {
    const user = userEvent.setup();
    const crop = { position: { x: 0.5, y: 0.3 }, scale: 1.5 };
    loadEntries([worldEntry({ imageFilename: "old.png", imageCrop: crop })]);
    const upload = vi.spyOn(WorldEntriesService, "uploadWorldEntryImage");
    vi.spyOn(WorldEntriesService, "getWorldEntryImageUrl").mockReturnValue(
      "https://x/old.png",
    );
    const update = vi
      .spyOn(WorldEntriesService, "updateWorldEntry")
      .mockResolvedValue();
    renderStrip();
    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(
      await screen.findByRole("menuitem", { name: "Crop image" }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Crop image" });
    await user.click(within(dialog).getByRole("button", { name: "Zoom out" }));
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(update).toHaveBeenCalledWith("entry-1", {
        imageCrop: { ...crop, scale: 1.4 },
      }),
    );
    expect(upload).not.toHaveBeenCalled();
  });

  it("leaves the portrait alone when the crop is cancelled", async () => {
    const user = userEvent.setup();
    loadEntries([worldEntry({ imageFilename: "old.png" })]);
    vi.spyOn(WorldEntriesService, "getWorldEntryImageUrl").mockReturnValue(
      "https://x/old.png",
    );
    const update = vi.spyOn(WorldEntriesService, "updateWorldEntry");
    renderStrip();
    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(
      await screen.findByRole("menuitem", { name: "Crop image" }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Crop image" });
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(update).not.toHaveBeenCalled();
  });

  it("offers Add image in More when there is no portrait", async () => {
    const user = userEvent.setup();
    loadEntries([worldEntry()]);
    renderStrip();
    await user.click(screen.getByRole("button", { name: "More" }));
    expect(
      await screen.findByRole("menuitem", { name: "Add image" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("menuitem", { name: "Remove image" }),
    ).not.toBeInTheDocument();
  });

  it("chooses the entry's own icon from More", async () => {
    const user = userEvent.setup();
    loadEntries([
      worldEntry({ icon: { key: "GiCompass", color: IconColors.Blue } }),
    ]);
    const update = vi
      .spyOn(WorldEntriesService, "updateWorldEntry")
      .mockResolvedValue();
    renderStrip();
    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(
      await screen.findByRole("menuitem", { name: "Choose icon" }),
    );
    const dialog = await screen.findByRole("dialog", {
      name: "Choose entry icon",
    });
    await user.click(
      within(dialog).getByRole("button", { name: "Remove icon" }),
    );
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(update).toHaveBeenCalledWith("entry-1", { icon: null }),
    );
  });

  it("removes the portrait", async () => {
    const user = userEvent.setup();
    loadEntries([worldEntry({ imageFilename: "old.png" })]);
    const update = vi
      .spyOn(WorldEntriesService, "updateWorldEntry")
      .mockResolvedValue();
    const removeImage = vi
      .spyOn(WorldEntriesService, "deleteWorldEntryImage")
      .mockResolvedValue();
    renderStrip();
    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(
      await screen.findByRole("menuitem", { name: "Remove image" }),
    );
    await waitFor(() => expect(removeImage).toHaveBeenCalled());
    expect(update).toHaveBeenCalledWith("entry-1", {
      imageFilename: null,
      imageCrop: null,
    });
  });
});

describe("entry header icon", () => {
  it("opens the icon picker from the icon for editors", async () => {
    const user = userEvent.setup();
    loadEntries([worldEntry()]);
    renderView();
    await user.click(
      await screen.findByRole("button", { name: "Choose icon" }),
    );
    expect(
      await screen.findByRole("dialog", { name: "Choose entry icon" }),
    ).toBeInTheDocument();
  });

  it("opens the icon picker on the Location Type's icon and keeps inheriting it", async () => {
    const user = userEvent.setup();
    const type = field({ id: "type", key: "locationType", label: "Type" });
    useWorldCategoriesStore.setState({
      fieldDefinitions: { type },
      categories: {
        [category.id]: {
          ...category,
          icon: { key: "GiCompass", color: IconColors.Blue },
        },
      },
    });
    loadEntries([worldEntry()]);
    useWorldEntriesStore.setState((store) => {
      store.fieldValueState.valuesByEntry = {
        "entry-1": {
          type: {
            entryId: "entry-1",
            fieldDefinitionId: "type",
            worldId: category.worldId,
            gmOnly: false,
            value: "Planet",
          },
        },
      };
    });
    const update = vi
      .spyOn(WorldEntriesService, "updateWorldEntry")
      .mockResolvedValue();
    renderView();
    await user.click(
      await screen.findByRole("button", { name: "Choose icon" }),
    );
    const dialog = await screen.findByRole("dialog", {
      name: "Choose entry icon",
    });
    expect(
      await within(dialog).findByRole("radio", { name: "World" }),
    ).toBeChecked();
    expect(
      within(dialog).getByRole("button", { name: "Green" }),
    ).toHaveAttribute("aria-pressed", "true");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(update).toHaveBeenCalledWith("entry-1", { icon: null }),
    );
  });

  it("uploads an image from the icon picker through the crop step", async () => {
    const user = userEvent.setup();
    loadEntries([worldEntry()]);
    const upload = vi
      .spyOn(WorldEntriesService, "uploadWorldEntryImage")
      .mockResolvedValue({ filename: "new.png", url: "https://x/new.png" });
    const update = vi
      .spyOn(WorldEntriesService, "updateWorldEntry")
      .mockResolvedValue();
    renderView();
    // The icon's own file input comes before the one behind More.
    const [input] = screen.getAllByTestId("world-entry-image-input");
    const openFiles = vi.spyOn(input, "click");
    await user.click(
      await screen.findByRole("button", { name: "Choose icon" }),
    );
    const picker = await screen.findByRole("dialog", {
      name: "Choose entry icon",
    });
    await user.click(within(picker).getByRole("tab", { name: "Image" }));
    await user.click(
      within(picker).getByRole("button", { name: "Upload image" }),
    );
    expect(openFiles).toHaveBeenCalled();
    // A refused file leaves the picker open.
    await user.upload(
      input,
      new File([new Uint8Array(3 * 1024 * 1024)], "big.png", {
        type: "image/png",
      }),
    );
    expect(
      screen.getByRole("dialog", { name: "Choose entry icon" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("dialog", { name: "Crop image" }),
    ).not.toBeInTheDocument();
    // An accepted one hands over to cropping.
    await user.click(
      within(picker).getByRole("button", { name: "Upload image" }),
    );
    const file = new File(["png"], "map.png", { type: "image/png" });
    await user.upload(input, file);
    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "Choose entry icon" }),
      ).not.toBeInTheDocument(),
    );
    const crop = await screen.findByRole("dialog", { name: "Crop image" });
    expect(upload).not.toHaveBeenCalled();
    await user.click(within(crop).getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(update).toHaveBeenCalledWith("entry-1", {
        imageFilename: "new.png",
        imageCrop: { position: { x: 0.5, y: 0.5 }, scale: 1 },
      }),
    );
    expect(upload).toHaveBeenCalledWith(category.worldId, "entry-1", file);
  });

  it("opens a portrait full size, for readers too", async () => {
    const user = userEvent.setup();
    vi.spyOn(WorldEntriesService, "getWorldEntryImageUrl").mockReturnValue(
      "https://x/map.png",
    );
    loadEntries([worldEntry({ imageFilename: "map.png" })], {
      "entry-1": {
        canEdit: false,
        canDelete: false,
        canChangePermissions: false,
      },
    });
    renderView();
    await user.click(await screen.findByRole("button", { name: "View image" }));
    const dialog = await screen.findByRole("dialog", { name: "Hollowmere" });
    expect(within(dialog).getByRole("img")).toHaveAttribute(
      "src",
      expect.stringContaining("map.png"),
    );
    // Focus starts on Close and shows its tooltip, which the first Escape
    // dismisses; the next closes the dialog.
    await user.keyboard("{Escape}{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("shows readers a plain icon", async () => {
    loadEntries([worldEntry()], {
      "entry-1": {
        canEdit: false,
        canDelete: false,
        canChangePermissions: false,
      },
    });
    renderView();
    await screen.findByRole("article");
    expect(
      screen.queryByRole("button", { name: "Choose icon" }),
    ).not.toBeInTheDocument();
  });
});

describe("entry Places", () => {
  const places = () => [
    worldEntry({ id: "region", name: "The Hinterlands" }),
    worldEntry({ id: "town", name: "Kingsmark", parentEntryId: "region" }),
    worldEntry({ id: "keep", name: "Kingsmark Keep", parentEntryId: "town" }),
    worldEntry({ id: "ford", name: "Ford of Ashes", parentEntryId: "region" }),
  ];

  it("offers Details and Places tabs in a category with nesting", () => {
    loadEntries(places());
    renderView("region");
    const tabs = screen.getByRole("navigation", {
      name: "The Hinterlands views",
    });
    const details = within(tabs).getByRole("link", { name: "Details" });
    expect(details).toHaveAttribute("aria-current", "page");
    const placesTab = within(tabs).getByRole("link", { name: "Places 2" });
    expect(placesTab).toHaveAttribute(
      "href",
      `/worlds/${category.worldId}/categories/${category.id}/entries/region/places`,
    );
  });

  it("lists the places inside as a tree by default", () => {
    loadEntries(places());
    renderView("region", category, "places");
    const list = screen.getByRole("region", {
      name: "Places in The Hinterlands",
    });
    const strip = within(list).getByRole("toolbar", {
      name: "Places actions",
    });
    expect(
      within(strip).getByRole("group", { name: "Layout" }),
    ).toBeInTheDocument();
    expect(
      within(list)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["Ford of Ashes", "Kingsmark"]);
    expect(
      within(list).getByRole("button", { name: "Places in Kingsmark" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("lists the places inside as cards, with those holding more as folders", () => {
    useWorldEntryLayoutStore.getState().setLayout(category.id, "grid");
    loadEntries(places());
    renderView("region", category, "places");
    expect(screen.getByRole("link", { name: "Places 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    const list = screen.getByRole("region", {
      name: "Places in The Hinterlands",
    });
    expect(
      within(list)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      [
        "Ford of Ashes",
        `/worlds/${category.worldId}/categories/${category.id}/entries/ford`,
      ],
      [
        "Kingsmark",
        `/worlds/${category.worldId}/categories/${category.id}/entries/town/places`,
      ],
    ]);
    expect(
      screen.queryByRole("region", { name: "Notes" }),
    ).not.toBeInTheDocument();
  });

  it("says when nothing is inside yet", () => {
    loadEntries(places());
    renderView("ford", category, "places");
    expect(
      screen.getByText("Nothing is inside Ford of Ashes yet."),
    ).toBeInTheDocument();
  });

  it("has no Places without nesting", () => {
    loadEntries(places());
    renderView("region", { ...category, supportsHierarchy: false }, "places");
    expect(
      screen.queryByRole("navigation", { name: "The Hinterlands views" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Places in The Hinterlands" }),
    ).not.toBeInTheDocument();
  });
});

describe("entry Notes", () => {
  it("edits Notes collaboratively below the fields", async () => {
    const user = userEvent.setup();
    const save = vi
      .spyOn(RichTextContentRepository, "writeIfUnchanged")
      .mockResolvedValue("v2");
    loadEntries([worldEntry()]);
    renderView();
    const notes = await screen.findByRole("region", { name: "Notes" });
    expect(within(notes).getByTestId("rich-text")).toHaveTextContent(
      `world-entry-notes-${category.worldId}-entry-1: 0 bytes`,
    );
    await user.click(
      within(notes).getByRole("button", { name: "Save document" }),
    );
    expect(save).toHaveBeenCalledWith(
      { table: "world_entries", column: "notes_content" },
      "entry-1",
      { notes_content: "\\x0708" },
      "v1",
    );
  });

  it("shows readers the notes without saving", async () => {
    const readOnly = {
      canEdit: false,
      canDelete: false,
      canChangePermissions: false,
    };
    loadEntries([worldEntry()], { "entry-1": readOnly });
    vi.mocked(WorldEntriesService.getWorldEntryNotesContent).mockResolvedValue({
      content: new Uint8Array([1, 2, 3]),
    });
    renderView();
    const notes = await screen.findByRole("region", { name: "Notes" });
    expect(within(notes).getByTestId("rich-text")).toHaveTextContent("3 bytes");
    expect(
      within(notes).queryByRole("button", { name: "Save document" }),
    ).not.toBeInTheDocument();
  });

  it("hides empty Notes from readers", async () => {
    const load = vi.mocked(WorldEntriesService.getWorldEntryNotesContent);
    loadEntries([worldEntry()], {
      "entry-1": {
        canEdit: false,
        canDelete: false,
        canChangePermissions: false,
      },
    });
    renderView();
    await waitFor(() => expect(load).toHaveBeenCalled());
    await waitFor(() =>
      expect(
        screen.queryByRole("region", { name: "Notes" }),
      ).not.toBeInTheDocument(),
    );
  });

  it("shows the entry's portrait in its header", () => {
    vi.spyOn(WorldEntriesService, "getWorldEntryImageUrl").mockImplementation(
      (worldId, entryId, filename) =>
        `https://x/${worldId}/${entryId}/${filename}`,
    );
    loadEntries([worldEntry({ imageFilename: "face.png" })]);
    const { container } = render(
      <MemoryRouter>
        <ConfirmProvider>
          <WorldEntryView
            category={category}
            entryId="entry-1"
            navigation={{
              view: {
                type: "entry",
                categoryId: category.id,
                entryId: "entry-1",
              },
              getLinkProps: () => ({ href: "/" }),
              navigate: vi.fn(),
            }}
          />
        </ConfirmProvider>
      </MemoryRouter>,
    );
    expect(container.querySelector("img")?.getAttribute("src")).toContain(
      `${category.worldId}/entry-1/face.png`,
    );
  });
});

describe("WorldEntryView", () => {
  it("shows the subtitle under the name", () => {
    const role = field({ id: "role", label: "Role" });
    useWorldCategoriesStore.setState({ fieldDefinitions: { role } });
    loadEntries([worldEntry()]);
    useWorldEntriesStore.setState((store) => {
      store.fieldValueState.valuesByEntry = {
        "entry-1": {
          role: {
            entryId: "entry-1",
            fieldDefinitionId: "role",
            worldId: category.worldId,
            gmOnly: false,
            value: "Mystic",
          },
        },
      };
    });
    renderView(undefined, { ...category, subtitleFieldDefinitionId: "role" });
    expect(screen.getByText("Mystic", { selector: "p" })).toBeInTheDocument();
  });

  it("shows the entry read-only to anyone who cannot edit it", () => {
    loadEntries([worldEntry()], {
      "entry-1": {
        canEdit: false,
        canDelete: false,
        canChangePermissions: false,
      },
    });
    renderView();
    expect(
      screen.getByRole("heading", { name: "Hollowmere" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("renames the entry in place", async () => {
    const user = userEvent.setup();
    const update = vi
      .spyOn(WorldEntriesService, "updateWorldEntry")
      .mockResolvedValue();
    loadEntries([worldEntry()]);
    renderView();
    const name = screen.getByRole("textbox", { name: "Name" });
    await user.clear(name);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "An entry needs a name.",
    );
    await user.type(name, "Hollowmere Keep");
    await waitFor(
      () =>
        expect(update).toHaveBeenCalledWith("entry-1", {
          name: "Hollowmere Keep",
        }),
      { timeout: 3000 },
    );
  });

  it("explains a missing or unreadable entry and links back to the list", () => {
    loadEntries([worldEntry({ id: "other", categoryId: "elsewhere" })]);
    renderView("other");
    expect(
      screen.getByText(
        "This entry was deleted, or you do not have access to it.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to Locations" }),
    ).toHaveAttribute(
      "href",
      getWorldViewPath(category.worldId, {
        type: "category",
        categoryId: category.id,
      }),
    );
  });
});

describe("rolling an entry", () => {
  const bound = (id: string) => ({
    packageId: "starforged",
    oracleId: id,
    resolvedOracleId: id,
  });
  const goals = oracle("starforged/character/goal", ["Escape the past"]);
  const roles = oracle("starforged/character/role", ["Navigator"]);
  const given = oracle("starforged/character/name/given_name", ["Kira"]);
  const family = oracle("starforged/character/name/family_name", ["Vale"]);
  const pronouns = field({
    id: "pronouns",
    key: "pronouns",
    label: "Pronouns",
  });
  const goal = field({
    id: "goal",
    key: "goal",
    label: "Goal",
    sortOrder: 1,
    binding: bound(goals._id),
  });
  const role = field({
    id: "role",
    key: "role",
    label: "Role",
    sortOrder: 2,
    binding: bound(roles._id),
  });

  beforeEach(() => {
    useWorldOraclesStore.setState({
      worldId: category.worldId,
      catalog: catalogOf(goals, roles, given, family),
      loading: false,
    });
    useWorldCategoriesStore.setState({
      fieldDefinitions: { pronouns, goal, role },
    });
  });

  it("fills only the empty fields", async () => {
    const user = userEvent.setup();
    const setValue = vi
      .spyOn(WorldEntryFieldValuesService, "setWorldEntryFieldValue")
      .mockResolvedValue();
    loadEntries([worldEntry()]);
    useWorldEntriesStore.setState((store) => {
      store.fieldValueState.valuesByEntry = {
        "entry-1": {
          goal: {
            entryId: "entry-1",
            fieldDefinitionId: "goal",
            worldId: category.worldId,
            gmOnly: false,
            value: "Revenge",
          },
        },
      };
    });
    render(
      <ConfirmProvider>
        <WorldEntryActions
          entry={useWorldEntriesStore.getState().entryState.entries["entry-1"]}
          categoryName="People"
          canShare={false}
          canEdit
          canDelete={false}
          onDeleted={vi.fn()}
          onError={vi.fn()}
        />
      </ConfirmProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Roll empty fields" }));
    await waitFor(() =>
      expect(setValue).toHaveBeenCalledWith(
        "entry-1",
        category.worldId,
        "role",
        "Navigator",
      ),
    );
    expect(setValue).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(useAppState.getState().announcement).toBe("Role: Navigator"),
    );
    // With nothing left to roll, the button stays under focus, disabled.
    expect(
      screen.getByRole("button", { name: "Roll empty fields" }),
    ).toHaveFocus();
  });

  it("fills a field once a rolled value gives it an oracle", async () => {
    const user = userEvent.setup();
    const setValue = vi
      .spyOn(WorldEntryFieldValuesService, "setWorldEntryFieldValue")
      .mockResolvedValue();
    const locations = oracle("starforged/derelict/location", ["Planetside"]);
    const planetside = oracle("starforged/derelict/type/planetside", ["Mine"]);
    useWorldOraclesStore.setState({
      catalog: catalogOf(locations, planetside),
    });
    useWorldCategoriesStore.setState({
      fieldDefinitions: {
        location: field({
          id: "location",
          key: "location",
          label: "Location",
          binding: bound(locations._id),
        }),
        type: field({
          id: "type",
          key: "type",
          label: "Type",
          sortOrder: 1,
          configuration: createWorldFieldConfiguration({
            rules: [
              {
                conditions: [
                  {
                    source: "entry",
                    fieldId: "location",
                    operator: "equals",
                    value: "Planetside",
                  },
                ],
                binding: bound(planetside._id),
              },
            ],
          }),
        }),
      },
    });
    loadEntries([worldEntry()]);
    render(
      <ConfirmProvider>
        <WorldEntryActions
          entry={useWorldEntriesStore.getState().entryState.entries["entry-1"]}
          categoryName="Derelicts"
          canShare={false}
          canEdit
          canDelete={false}
          onDeleted={vi.fn()}
          onError={vi.fn()}
        />
      </ConfirmProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Roll empty fields" }));
    await waitFor(() =>
      expect(setValue).toHaveBeenCalledWith(
        "entry-1",
        category.worldId,
        "type",
        "Mine",
      ),
    );
    expect(setValue).toHaveBeenCalledWith(
      "entry-1",
      category.worldId,
      "location",
      "Planetside",
    );
    expect(setValue).toHaveBeenCalledTimes(2);
  });

  it("moves Visible to and Roll empty fields into More in a narrow header", async () => {
    const user = userEvent.setup();
    const setValue = vi
      .spyOn(WorldEntryFieldValuesService, "setWorldEntryFieldValue")
      .mockResolvedValue();
    loadEntries([worldEntry()]);
    render(
      <ConfirmProvider>
        <WorldEntryActions
          entry={useWorldEntriesStore.getState().entryState.entries["entry-1"]}
          compact
          categoryName="People"
          canShare
          canEdit
          canDelete={false}
          onDeleted={vi.fn()}
          onError={vi.fn()}
        />
      </ConfirmProvider>,
    );
    expect(
      screen.queryByRole("button", { name: /Visible to/ }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "More" }));
    expect(
      await screen.findByRole("menuitemradio", { name: "Guides only" }),
    ).toBeInTheDocument();
    await user.click(
      await screen.findByRole("menuitem", { name: "Roll empty fields" }),
    );
    await waitFor(() => expect(setValue).toHaveBeenCalled());
  });

  it("rolls a name from the header", async () => {
    const user = userEvent.setup();
    vi.spyOn(WorldEntriesService, "updateWorldEntry").mockResolvedValue();
    loadEntries([worldEntry()]);
    renderView();
    await user.click(screen.getByRole("button", { name: "Roll a name" }));
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue(
      "Kira Vale",
    );
  });
});
