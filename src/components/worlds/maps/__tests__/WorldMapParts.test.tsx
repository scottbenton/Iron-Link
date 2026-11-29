import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PaintSettings } from "lib/worldMap/paint";

import { translate } from "../../categories/__tests__/fixtures";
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
    expect(onCreate).toHaveBeenCalledWith("Ashfall");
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
