import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { IconColors } from "types/Icon.type";

import { useWorldEntriesStore } from "stores/worldEntries.store";

import { ReadPermissions } from "repositories/shared.types";

import { IWorldEntry } from "services/worldEntries.service";
import { IWorldMapIcon } from "services/worldMaps.service";

import { category, translate } from "../../categories/__tests__/fixtures";
import { MAP_CATEGORY_ICON_KEY } from "../../categories/categoryIcons";
import { worldEntry } from "../../entries/__tests__/fixtures";
import { WorldEntryMap } from "../WorldEntryMap";
import { WorldMapScreen } from "../WorldMapScreen";
import {
  loadMap,
  navigation,
  renderMap,
  stubViewportSize,
  worldMap,
} from "./fixtures";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("stores/auth.store", () => ({ useUID: () => "author" }));
vi.mock("react-i18next", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-i18next")>()),
  useTranslation: () => ({ t: translate }),
}));

const town = worldEntry();
const inn = worldEntry({
  id: "inn",
  name: "The Hearth",
  parentEntryId: town.id,
});
const mill = worldEntry({
  id: "mill",
  name: "Old Mill",
  parentEntryId: town.id,
});
const well = worldEntry({ id: "well", name: "Well", parentEntryId: town.id });
const ford: IWorldMapIcon = {
  id: "ford",
  mapEntryId: town.id,
  x: 100,
  y: 100,
  icon: { key: MAP_CATEGORY_ICON_KEY, color: IconColors.Blue },
  label: "Ford",
};

function loadEntries(entries: IWorldEntry[]) {
  useWorldEntriesStore.setState((store) => ({
    entryState: {
      ...store.entryState,
      entries: Object.fromEntries(entries.map((item) => [item.id, item])),
      permissions: Object.fromEntries(
        entries.map((item) => [
          item.id,
          { canEdit: true, canDelete: true, canChangePermissions: true },
        ]),
      ),
    },
  }));
}

function renderEntryMap(canEdit = true) {
  return renderMap(
    <WorldEntryMap
      entry={town}
      category={category}
      canEdit={canEdit}
      navigation={navigation}
    />,
  );
}

beforeEach(() => {
  stubViewportSize();
  loadEntries([town, inn, mill, well]);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("WorldEntryMap", () => {
  it("shows progress while the map loads", () => {
    loadMap(town.id, { loading: true });
    renderEntryMap();
    expect(
      screen.getByRole("progressbar", { name: "Loading map" }),
    ).toBeInTheDocument();
  });

  it("tells readers there is no map yet", () => {
    loadMap(town.id);
    renderEntryMap(false);
    expect(screen.getByText("Hollowmere has no map yet.")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Make map" }),
    ).not.toBeInTheDocument();
  });

  it("lets editors make a map with the chosen grid", async () => {
    const actions = loadMap(town.id);
    renderEntryMap();
    const section = screen.getByRole("region", { name: "Make a map" });
    await userEvent.click(
      within(section).getByRole("radio", { name: /Squares/ }),
    );
    await userEvent.click(
      within(section).getByRole("button", { name: "Make map" }),
    );
    expect(actions.createMap).toHaveBeenCalledWith(
      town.worldId,
      town.id,
      "square",
    );
  });

  it("shows a load error when there is no map to fall back on", () => {
    loadMap(town.id, { error: "offline" });
    renderEntryMap();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Could not load this map. Please reopen it to try again.",
    );
  });

  it("gives editors the tools their map's grid allows", async () => {
    loadMap(town.id, { map: worldMap() });
    renderEntryMap();
    const toolbar = screen.getByRole("toolbar", { name: "Map tools" });
    for (const name of [
      "Move around, or drag a place or icon",
      "Paint Grass",
      "Draw paths (start on a path to remove it)",
      "Erase",
      "Add places to the map",
      "Add icons to the map",
    ])
      expect(within(toolbar).getByRole("button", { name })).toBeInTheDocument();
    // There is no background image to move.
    expect(
      within(toolbar).queryByRole("button", { name: "Move background" }),
    ).not.toBeInTheDocument();

    await userEvent.click(
      within(toolbar).getByRole("button", { name: "Paint Grass" }),
    );
    expect(
      screen.getByRole("group", { name: "Brush settings" }),
    ).toBeInTheDocument();
    await userEvent.click(
      within(toolbar).getByRole("button", { name: "Erase" }),
    );
    expect(
      screen.getByRole("group", { name: "Eraser settings" }),
    ).toBeInTheDocument();
  });

  it("paints the highlighted cell from the keyboard", async () => {
    const actions = loadMap(town.id, { map: worldMap() });
    renderEntryMap();
    await userEvent.click(screen.getByRole("button", { name: "Paint Grass" }));
    const map = screen.getByRole("application", { name: "Map of Hollowmere" });
    expect(map).toHaveAccessibleDescription(/Space or Enter uses the tool/);
    map.focus();
    // The first arrow shows the cell in the middle; the next moves it.
    await userEvent.keyboard("{ArrowRight}{ArrowRight} ");
    expect(actions.paint).toHaveBeenCalledTimes(1);
    expect(actions.paint).toHaveBeenCalledWith(town.id, {
      "1,0": { c: "grass" },
    });
  });

  it("offers a map without a grid an image, and no paint tools", () => {
    loadMap(town.id, { map: worldMap({ grid: "none" }) });
    renderEntryMap();
    const toolbar = screen.getByRole("toolbar", { name: "Map tools" });
    expect(
      within(toolbar).getByRole("button", { name: "Add background image" }),
    ).toBeInTheDocument();
    expect(
      within(toolbar).queryByRole("button", { name: "Erase" }),
    ).not.toBeInTheDocument();
  });

  it("lists the map's options", async () => {
    const actions = loadMap(town.id, { map: worldMap() });
    renderEntryMap();
    await userEvent.click(screen.getByRole("button", { name: "Map options" }));
    const menu = await screen.findByRole("menu");
    expect(
      within(menu).getByRole("menuitem", { name: /Add background image/ }),
    ).toBeInTheDocument();
    // Nothing is painted, so there is nothing to clear.
    expect(
      within(menu).getByRole("menuitem", { name: /Clear map/ }),
    ).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(
      within(menu).getByRole("menuitemcheckbox", { name: /Hex flowers/ }),
    );
    expect(actions.updateMap).toHaveBeenCalledWith(town.id, {
      hexFlowers: true,
    });
  });

  it("changes the grid from the options while nothing is painted", async () => {
    const actions = loadMap(town.id, { map: worldMap() });
    renderEntryMap();
    await userEvent.click(screen.getByRole("button", { name: "Map options" }));
    await userEvent.click(
      await screen.findByRole("menuitem", { name: /Change grid/ }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Change grid" });
    const save = within(dialog).getByRole("button", { name: "Change grid" });
    expect(save).toBeDisabled();
    await userEvent.click(
      within(dialog).getByRole("radio", { name: /Squares/ }),
    );
    await userEvent.click(save);
    expect(actions.updateMap).toHaveBeenCalledWith(town.id, { grid: "square" });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("pins places, grouping those that share a spot", async () => {
    loadMap(town.id, {
      map: worldMap({ grid: "square" }),
      pins: [
        { entryId: inn.id, mapEntryId: town.id, x: 0, y: 0 },
        { entryId: mill.id, mapEntryId: town.id, x: 200, y: 0 },
        { entryId: well.id, mapEntryId: town.id, x: 200, y: 0 },
      ],
      icons: [ford],
    });
    renderEntryMap(false);
    // Readers see icons, but cannot open them.
    expect(screen.getByRole("img", { name: "Ford" })).toBeInTheDocument();
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
    expect(
      screen.getByRole("application", { name: "Map of Hollowmere" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "The Hearth" })).toHaveAttribute(
      "href",
      "/worlds/world-1/inn",
    );
    // A group's count stands in for its names, so none shows under it.
    expect(screen.queryByText("2 places")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "2 places" }));
    const menu = await screen.findByRole("menu");
    expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual(["Old Mill", "Well"]);
  });

  it("groups an icon with a place on its spot, and edits it from there", async () => {
    loadMap(town.id, {
      map: worldMap({ grid: "square" }),
      pins: [{ entryId: inn.id, mapEntryId: town.id, x: 0, y: 0 }],
      icons: [{ ...ford, x: 0, y: 0 }],
    });
    renderEntryMap();
    await userEvent.click(
      screen.getByRole("button", { name: "1 place and 1 icon" }),
    );
    const menu = await screen.findByRole("menu");
    expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual(["The Hearth", "Ford"]);
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Ford" }));
    expect(
      await screen.findByRole("dialog", { name: "Edit icon" }),
    ).toBeInTheDocument();
  });

  it("opens a planet icon on the Space tab and saves a new variation with its glyph", async () => {
    const planet = {
      kind: "planet",
      version: 1,
      type: "terran-wet",
      seed: 40,
      palette: "earth",
      clouds: true,
      ring: false,
      animate: true,
    } as const;
    const station = {
      ...ford,
      icon: { key: "GiWorld", color: IconColors.Green, generated: planet },
    };
    const actions = loadMap(town.id, {
      map: worldMap({ grid: "square" }),
      icons: [station],
    });
    renderEntryMap();
    await userEvent.click(
      screen.getByRole("button", { name: "Edit icon Ford" }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Edit icon" });
    expect(within(dialog).getByRole("tab", { name: "Space" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Variation 3" }),
    );
    await userEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    expect(actions.updateIcon).toHaveBeenCalledWith({
      ...station,
      icon: {
        key: "GiWorld",
        color: IconColors.Green,
        generated: { ...planet, seed: 42 },
      },
    });
  });

  it("lets editors relabel an icon, and remove it with an undo", async () => {
    const actions = loadMap(town.id, {
      map: worldMap({ grid: "square" }),
      icons: [ford],
    });
    renderEntryMap();
    await userEvent.click(
      screen.getByRole("button", { name: "Edit icon Ford" }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Edit icon" });
    const label = within(dialog).getByRole("textbox", {
      name: "Label (optional)",
    });
    await userEvent.clear(label);
    await userEvent.type(label, "Old ford{Enter}");
    expect(actions.updateIcon).toHaveBeenCalledWith({
      ...ford,
      label: "Old ford",
    });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Edit icon Ford" }),
    );
    await userEvent.click(
      await screen.findByRole("button", { name: "Remove from map" }),
    );
    expect(actions.removeIcon).toHaveBeenCalledWith(ford);
    await userEvent.click(await screen.findByRole("button", { name: "Undo" }));
    expect(actions.addIcon).toHaveBeenCalledWith(ford);
  });
  it("moves an icon to a spot picked from the keyboard", async () => {
    const actions = loadMap(town.id, {
      map: worldMap({ grid: "square" }),
      icons: [ford],
    });
    renderEntryMap();
    const map = screen.getByRole("application", { name: "Map of Hollowmere" });
    await userEvent.click(
      screen.getByRole("button", { name: "Edit icon Ford" }),
    );
    await userEvent.click(await screen.findByRole("button", { name: "Move" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Moving Ford");
    await waitFor(() => expect(map).toHaveFocus());
    await userEvent.keyboard("{ArrowRight}{ArrowRight} ");
    expect(actions.updateIcon).toHaveBeenCalledTimes(1);
    expect(actions.updateIcon).toHaveBeenCalledWith(
      expect.objectContaining({ id: ford.id, label: ford.label }),
    );
    expect(await screen.findByText("Moved Ford")).toBeInTheDocument();
    expect(screen.queryByText("Moving Ford")).not.toBeInTheDocument();
  });

  it("uses the icon tool in the middle of a map without a grid", async () => {
    loadMap(town.id, { map: worldMap({ grid: "none" }) });
    renderEntryMap();
    await userEvent.click(
      screen.getByRole("button", { name: "Add icons to the map" }),
    );
    const map = screen.getByRole("application", { name: "Map of Hollowmere" });
    expect(map).toHaveAccessibleDescription(/in the middle of the view/);
    map.focus();
    await userEvent.keyboard("{Enter}");
    expect(
      await screen.findByRole("dialog", { name: "Add icon" }),
    ).toBeInTheDocument();
  });

  it("lets readers reach an icon, and lists one sharing a spot as unavailable", async () => {
    loadMap(town.id, {
      map: worldMap({ grid: "square" }),
      pins: [{ entryId: inn.id, mapEntryId: town.id, x: 0, y: 0 }],
      icons: [ford, { ...ford, id: "stones", label: "Stones", x: 0, y: 0 }],
    });
    renderEntryMap(false);
    expect(screen.getByRole("img", { name: "Ford" })).toHaveAttribute(
      "tabindex",
      "0",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "1 place and 1 icon" }),
    );
    const menu = await screen.findByRole("menu");
    expect(
      within(menu).getByRole("menuitem", { name: "Stones" }),
    ).toHaveAttribute("aria-disabled", "true");
  });
});

describe("WorldMapScreen", () => {
  it("shows its fallback until the entry has a map", () => {
    loadMap(town.id);
    renderMap(<WorldMapScreen entry={town} fallback={<p>No map</p>} />);
    expect(screen.getByText("No map")).toBeInTheDocument();
  });

  it("shows icons and places everyone can read, only as pictures", () => {
    loadEntries([
      town,
      inn,
      { ...mill, readPermissions: ReadPermissions.OnlyGuides },
    ]);
    loadMap(town.id, {
      map: worldMap({ grid: "square" }),
      pins: [
        { entryId: inn.id, mapEntryId: town.id, x: 0, y: 0 },
        { entryId: mill.id, mapEntryId: town.id, x: 200, y: 0 },
      ],
      icons: [ford],
    });
    renderMap(<WorldMapScreen entry={town} fallback={null} />);
    expect(screen.getByRole("img", { name: "The Hearth" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Ford" })).toBeInTheDocument();
    expect(
      screen.queryByRole("img", { name: "Old Mill" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("names everything sharing a spot", () => {
    loadMap(town.id, {
      map: worldMap({ grid: "square" }),
      pins: [
        { entryId: inn.id, mapEntryId: town.id, x: 0, y: 0 },
        { entryId: well.id, mapEntryId: town.id, x: 0, y: 0 },
      ],
    });
    renderMap(<WorldMapScreen entry={town} fallback={null} />);
    expect(
      screen.getByRole("img", { name: "2 places: The Hearth, Well" }),
    ).toBeInTheDocument();
  });
});
