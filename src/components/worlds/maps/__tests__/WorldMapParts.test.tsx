import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { WorldFieldType } from "types/worldField.type";

import { useAppState } from "stores/appState.store";
import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldOraclesStore } from "stores/worldOracles.store";

import { catalogOf, oracle } from "lib/__tests__/worldOracleFixtures";
import { createWorldFieldConfiguration } from "lib/worldFieldRules";
import { PaintSettings } from "lib/worldMap/paint";

import { field, translate } from "../../categories/__tests__/fixtures";
import { worldEntry } from "../../entries/__tests__/fixtures";
import { WorldMapClearDialog } from "../WorldMapClearDialog";
import { WorldMapNewPlaceDialog } from "../WorldMapNewPlaceDialog";
import { WorldMapPaintPicker } from "../WorldMapPaintPicker";
import { WorldMapPinStatus } from "../WorldMapPinStatus";
import { loadMap, renderMap } from "./fixtures";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("stores/auth.store", () => ({ useUID: () => "author" }));
vi.mock("react-i18next", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-i18next")>()),
  useTranslation: () => ({ t: translate }),
}));

describe("WorldMapClearDialog", () => {
  it("clears the map and closes", async () => {
    const actions = loadMap("entry-1");
    const onClose = vi.fn();
    renderMap(
      <WorldMapClearDialog
        entryId="entry-1"
        open
        onClose={onClose}
        onError={vi.fn()}
      />,
    );
    const dialog = screen.getByRole("dialog", { name: "Clear this map?" });
    expect(dialog).toHaveTextContent(
      "Pins and the background image stay where they are.",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Clear map" }),
    );
    expect(actions.clearMap).toHaveBeenCalledWith("entry-1");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("hands a failure back and stays open", async () => {
    const actions = loadMap("entry-1");
    const failure = new Error("offline");
    actions.clearMap.mockRejectedValueOnce(failure);
    const onClose = vi.fn();
    const onError = vi.fn();
    renderMap(
      <WorldMapClearDialog
        entryId="entry-1"
        open
        onClose={onClose}
        onError={onError}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Clear map" }));
    await waitFor(() => expect(onError).toHaveBeenCalledWith(failure));
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("WorldMapNewPlaceDialog", () => {
  it("adds the place with its trimmed name on Enter", async () => {
    const onCreate = vi.fn(() => Promise.resolve());
    const onClose = vi.fn();
    renderMap(
      <WorldMapNewPlaceDialog
        worldId="world-1"
        categoryId="category-1"
        locationType="Village"
        locationTypeFieldId="type"
        parentEntryId="entry-1"
        onCreate={onCreate}
        onClose={onClose}
      />,
    );
    const dialog = screen.getByRole("dialog", { name: "New Village" });
    const add = within(dialog).getByRole("button", { name: "Add place" });
    expect(add).toBeDisabled();
    await userEvent.type(
      within(dialog).getByRole("textbox", { name: "Name" }),
      "  Ashfall {Enter}",
    );
    expect(onCreate).toHaveBeenCalledWith("Ashfall", []);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("stays open when the place cannot be made", async () => {
    const onCreate = vi.fn(() => Promise.reject(new Error("offline")));
    const onClose = vi.fn();
    renderMap(
      <WorldMapNewPlaceDialog
        worldId="world-1"
        categoryId="category-1"
        locationType={null}
        locationTypeFieldId="type"
        parentEntryId="entry-1"
        onCreate={onCreate}
        onClose={onClose}
      />,
    );
    const dialog = screen.getByRole("dialog", { name: "New place" });
    await userEvent.type(
      within(dialog).getByRole("textbox", { name: "Name" }),
      "Ashfall",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Add place" }),
    );
    await waitFor(() =>
      expect(
        within(dialog).getByRole("button", { name: "Add place" }),
      ).toBeEnabled(),
    );
    expect(onClose).not.toHaveBeenCalled();
  });

  describe("randomizing a planet", () => {
    const bound = (id: string) => ({
      packageId: "starforged",
      oracleId: id,
      resolvedOracleId: id,
    });
    const optionList = (suggestions: string[]) => ({
      ...createWorldFieldConfiguration(),
      suggestions,
    });

    function loadPlanets(classes: string[], names: string[]) {
      const classOracle = oracle("starforged/planet/class", classes);
      useWorldOraclesStore.setState({
        worldId: "world-1",
        loading: false,
        catalog: catalogOf(
          classOracle,
          ...names.map((name) =>
            oracle(`starforged/planet/${name.toLowerCase()}/name`, [
              `${name}fall`,
            ]),
          ),
        ),
      });
      useWorldCategoriesStore.setState({
        fieldDefinitions: {
          type: field({
            id: "type",
            key: "locationType",
            label: "Location Type",
            type: WorldFieldType.Select,
            configuration: optionList(["Planet"]),
          }),
          class: field({
            id: "class",
            key: "planetClass",
            label: "Planet Class",
            type: WorldFieldType.Select,
            sortOrder: 1,
            configuration: optionList(classes),
            binding: bound(classOracle._id),
          }),
        },
      });
    }

    function renderPlanet(onCreate = vi.fn(() => Promise.resolve())) {
      const onClose = vi.fn();
      renderMap(
        <WorldMapNewPlaceDialog
          worldId="world-1"
          categoryId="category-1"
          locationType="Planet"
          locationTypeFieldId="type"
          parentEntryId="entry-1"
          onCreate={onCreate}
          onClose={onClose}
        />,
      );
      return {
        onCreate,
        onClose,
        dialog: screen.getByRole("dialog", { name: "New Planet" }),
      };
    }

    afterEach(() => {
      cleanup();
      useWorldOraclesStore.setState({ catalog: null });
      useWorldCategoriesStore.setState({ fieldDefinitions: {} });
    });

    it("makes the planet with a rolled class and a name from it", async () => {
      loadPlanets(["Desert World"], ["Desert"]);
      const { onCreate, onClose, dialog } = renderPlanet();
      await userEvent.click(
        within(dialog).getByRole("button", { name: "Randomize" }),
      );
      expect(onCreate).toHaveBeenCalledWith("Desertfall", [
        { fieldId: "class", value: "Desert World" },
      ]);
      await waitFor(() => expect(onClose).toHaveBeenCalled());
      expect(useAppState.getState().announcement).toBe(
        "Name: Desertfall; Planet Class: Desert World",
      );
    });

    it("keeps a typed name", async () => {
      loadPlanets(["Desert World"], ["Desert"]);
      const { onCreate, onClose, dialog } = renderPlanet();
      await userEvent.type(
        within(dialog).getByRole("textbox", { name: "Name" }),
        "Kepler",
      );
      await userEvent.click(
        within(dialog).getByRole("button", { name: "Randomize" }),
      );
      expect(onCreate).toHaveBeenCalledWith("Kepler", [
        { fieldId: "class", value: "Desert World" },
      ]);
      await waitFor(() => expect(onClose).toHaveBeenCalled());
    });

    it("is not offered when a class it can roll has no names", () => {
      loadPlanets(["Desert World", "Ice World"], ["Desert"]);
      const { dialog } = renderPlanet();
      expect(
        within(dialog).queryByRole("button", { name: "Randomize" }),
      ).not.toBeInTheDocument();
    });

    it("is not offered to a player when the class is Guide-only", () => {
      loadPlanets(["Desert World"], ["Desert"]);
      const { class: planetClass, ...rest } =
        useWorldCategoriesStore.getState().fieldDefinitions;
      useWorldCategoriesStore.setState({
        fieldDefinitions: { ...rest, class: { ...planetClass, gmOnly: true } },
      });
      const { dialog } = renderPlanet();
      expect(
        within(dialog).queryByRole("button", { name: "Randomize" }),
      ).not.toBeInTheDocument();
    });
  });
});

describe("WorldMapPaintPicker", () => {
  const settings: PaintSettings = {
    tool: "brush",
    terrain: "grass",
    size: 0,
    eraser: "all",
  };

  it("picks the brush's terrain and size", async () => {
    const onSettingsChange = vi.fn();
    renderMap(
      <WorldMapPaintPicker
        settings={settings}
        onSettingsChange={onSettingsChange}
      />,
    );
    const terrains = screen.getByRole("radiogroup", { name: "Terrain" });
    expect(
      within(terrains).getByRole("radio", { name: "Grass" }),
    ).toHaveAttribute("aria-checked", "true");
    await userEvent.click(
      within(terrains).getByRole("radio", { name: "Water" }),
    );
    expect(onSettingsChange).toHaveBeenLastCalledWith({
      ...settings,
      terrain: "water",
    });
    const sizes = screen.getByRole("group", { name: "Brush size" });
    await userEvent.click(within(sizes).getByRole("button", { name: "Large" }));
    expect(onSettingsChange).toHaveBeenLastCalledWith({ ...settings, size: 2 });
    expect(
      screen.queryByRole("group", { name: "Erase" }),
    ).not.toBeInTheDocument();
  });

  it("picks what the eraser takes", async () => {
    const onSettingsChange = vi.fn();
    renderMap(
      <WorldMapPaintPicker
        settings={{ ...settings, tool: "eraser" }}
        onSettingsChange={onSettingsChange}
      />,
    );
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
    const erase = screen.getByRole("group", { name: "Erase" });
    await userEvent.click(
      within(erase).getByRole("button", { name: "Paths only" }),
    );
    expect(onSettingsChange).toHaveBeenLastCalledWith({
      ...settings,
      tool: "eraser",
      eraser: "path",
    });
  });
});

describe("WorldMapPinStatus", () => {
  const inn = worldEntry({ id: "inn", name: "The Hearth" });

  it("says what a tap puts down", () => {
    renderMap(
      <WorldMapPinStatus
        mapName="Hollowmere"
        places={[{ entry: inn, where: "elsewhere" }]}
        target={{ type: "entry", entryId: "inn" }}
        onRemove={vi.fn()}
        busy={false}
      />,
    );
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("The Hearth");
    expect(status).toHaveTextContent(
      "Pick a spot to move it into Hollowmere and pin it",
    );
    expect(within(status).queryByRole("button")).not.toBeInTheDocument();
  });

  it("names a new place by its type", () => {
    renderMap(
      <WorldMapPinStatus
        mapName="Hollowmere"
        places={[]}
        target={{ type: "new", locationType: null }}
        onRemove={vi.fn()}
        busy={false}
      />,
    );
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("A new place");
    expect(status).toHaveTextContent("Pick a spot on the map to add it");
  });

  it("takes a pinned place off the map", async () => {
    const onRemove = vi.fn();
    renderMap(
      <WorldMapPinStatus
        mapName="Hollowmere"
        places={[{ entry: inn, where: "pinned" }]}
        target={{ type: "entry", entryId: "inn" }}
        onRemove={onRemove}
        busy={false}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Pick a new spot or drag its pin to move it",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Remove from map" }),
    );
    expect(onRemove).toHaveBeenCalledWith(inn);
  });
});
