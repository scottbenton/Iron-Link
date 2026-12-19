import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { IconColors } from "types/Icon.type";

import { WorldMapChunk } from "lib/worldMap/chunks";

import { WorldEntriesService } from "services/worldEntries.service";
import {
  IWorldMap,
  IWorldMapIcon,
  WorldMapsService,
} from "services/worldMaps.service";

import { getDisplayedChunks, useWorldMapsStore } from "../worldMaps.store";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("ui/components/Toast", () => ({
  toast: { info: vi.fn(), success: vi.fn(), warning: vi.fn(), error: vi.fn() },
}));
vi.mock("services/analytics.service", () => ({
  AnalyticsService: { logError: vi.fn() },
}));

const store = () => useWorldMapsStore.getState();
const map = () => store().maps.region;

let onChunks: (chunks: WorldMapChunk[], replace: boolean) => void;
let onPins: Parameters<typeof WorldMapsService.listenToWorldMapPins>[1];
let onIcons: Parameters<typeof WorldMapsService.listenToWorldMapIcons>[1];
let stop: () => void;

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(WorldMapsService, "listenToWorldMap").mockImplementation(
    (_, onMap) => {
      onMap({
        entryId: "region",
        worldId: "world",
        grid: "hex_pointy",
        hexFlowers: false,
        background: null,
        space: null,
      });
      return () => {};
    },
  );
  vi.spyOn(WorldMapsService, "listenToWorldMapChunks").mockImplementation(
    (_, callback) => {
      onChunks = callback;
      return () => {};
    },
  );
  vi.spyOn(WorldMapsService, "listenToWorldMapPins").mockImplementation(
    (_, callback) => {
      onPins = callback;
      return () => {};
    },
  );
  vi.spyOn(WorldMapsService, "listenToWorldMapIcons").mockImplementation(
    (_, callback) => {
      onIcons = callback;
      return () => {};
    },
  );
  stop = store().listenToWorldMap("region");
});

afterEach(() => {
  stop();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const chunk = (
  cells: WorldMapChunk["cells"],
  version: number,
): WorldMapChunk => ({ x: 0, y: 0, cells, version });

describe("world map loading", () => {
  it("loads once the map, its chunks, its pins and its icons have all arrived", () => {
    expect(map().loading).toBe(true);
    onPins([], [], true);
    onIcons([], [], true);
    expect(map().loading).toBe(true);
    onChunks([chunk({ "0,0": { c: "snow" } }, 1)], true);
    expect(map().loading).toBe(false);
  });
});

describe("world map painting", () => {
  it("shows paint at once and saves it after a pause", async () => {
    const paint = vi
      .spyOn(WorldMapsService, "paintCells")
      .mockResolvedValue([chunk({ "0,0": { c: "grass" } }, 2)]);
    store().paint("region", { "0,0": { c: "grass" } });
    expect(getDisplayedChunks(map())[0].cells).toEqual({
      "0,0": { c: "grass" },
    });
    expect(paint).not.toHaveBeenCalled();
    await vi.runAllTimersAsync();
    expect(paint).toHaveBeenCalledWith("region", { "0,0": { c: "grass" } });
    expect(map().pending).toEqual({});
    expect(map().chunks["0,0"].version).toBe(2);
  });

  it("keeps cells painted again while a save is out", async () => {
    let finish: (chunks: WorldMapChunk[]) => void = () => {};
    const paint = vi
      .spyOn(WorldMapsService, "paintCells")
      .mockImplementationOnce(
        () => new Promise((resolve) => (finish = resolve)),
      )
      .mockResolvedValue([chunk({ "0,0": { c: "water" } }, 3)]);
    store().paint("region", { "0,0": { c: "grass" } });
    vi.advanceTimersByTime(300);
    store().paint("region", { "0,0": { c: "water" } });
    finish([chunk({ "0,0": { c: "grass" } }, 2)]);
    await vi.advanceTimersByTimeAsync(0);
    expect(map().pending).toEqual({ "0,0": { c: "water" } });
    expect(getDisplayedChunks(map())[0].cells["0,0"]).toEqual({ c: "water" });
    await vi.runAllTimersAsync();
    expect(paint).toHaveBeenLastCalledWith("region", { "0,0": { c: "water" } });
    expect(map().pending).toEqual({});
  });

  it("drops realtime echoes older than the chunk it holds", () => {
    onChunks([chunk({ "0,0": { c: "snow" } }, 3)], false);
    onChunks([chunk({ "0,0": { c: "grass" } }, 2)], false);
    expect(map().chunks["0,0"].cells).toEqual({ "0,0": { c: "snow" } });
  });

  it("puts refused cells back to what is stored", async () => {
    onChunks([chunk({ "0,0": { c: "snow" } }, 3)], true);
    vi.spyOn(WorldMapsService, "paintCells").mockRejectedValue(
      new Error("refused"),
    );
    store().paint("region", { "0,0": null });
    expect(getDisplayedChunks(map())).toEqual([]);
    await expect(store().flush("region")).rejects.toThrow("refused");
    expect(getDisplayedChunks(map())[0].cells).toEqual({
      "0,0": { c: "snow" },
    });
  });

  it("keeps an untouched chunk's object, so drawing can cache it", () => {
    const stored = chunk({ "0,0": { c: "snow" } }, 3);
    onChunks(
      [stored, { ...stored, x: 1, cells: { "16,0": { c: "sand" } } }],
      true,
    );
    store().paint("region", { "16,0": null });
    const shown = getDisplayedChunks(map());
    expect(shown).toHaveLength(1);
    expect(shown[0]).toBe(map().chunks["0,0"]);
  });
});

describe("world map backgrounds", () => {
  const withBackground: IWorldMap = {
    entryId: "region",
    worldId: "world",
    grid: "none",
    hexFlowers: false,
    background: { filename: "old.png", x: -40, y: 12, width: 900 },
    space: null,
  };

  it("keeps a replaced image's place and removes the old file after", async () => {
    const order: string[] = [];
    vi.spyOn(WorldEntriesService, "uploadWorldMapBackground").mockResolvedValue(
      { filename: "new.png", url: "" },
    );
    const update = vi
      .spyOn(WorldMapsService, "updateWorldMap")
      .mockImplementation(async (_, changes) => {
        order.push("update");
        return { ...withBackground, ...changes };
      });
    const remove = vi
      .spyOn(WorldEntriesService, "deleteWorldMapBackground")
      .mockImplementation(async () => {
        order.push("delete");
      });
    await store().setBackground(withBackground, new File(["x"], "new.png"));
    expect(update).toHaveBeenCalledWith("region", {
      background: { filename: "new.png", x: -40, y: 12, width: 900 },
    });
    expect(remove).toHaveBeenCalledWith("world", "region", "old.png");
    expect(order).toEqual(["update", "delete"]);
  });

  it("keeps the old file when the map refuses the change", async () => {
    vi.spyOn(WorldMapsService, "updateWorldMap").mockRejectedValue(
      new Error("refused"),
    );
    const remove = vi.spyOn(WorldEntriesService, "deleteWorldMapBackground");
    await expect(store().setBackground(withBackground, null)).rejects.toThrow(
      "refused",
    );
    expect(remove).not.toHaveBeenCalled();
  });
  it("removes the image's file once a space background takes its place", async () => {
    const space = {
      kind: "space",
      version: 1,
      seed: 7,
      palette: "ice",
      stars: 0.5,
      animate: true,
    } as const;
    const order: string[] = [];
    const update = vi
      .spyOn(WorldMapsService, "updateWorldMap")
      .mockImplementation(async () => {
        order.push("update");
        return { ...withBackground, background: null, space };
      });
    vi.spyOn(
      WorldEntriesService,
      "deleteWorldMapBackground",
    ).mockImplementation(async () => {
      order.push("delete");
    });
    await store().setSpaceBackground(withBackground, space);
    expect(update).toHaveBeenCalledWith("region", { space });
    expect(map().map?.space).toEqual(space);
    expect(order).toEqual(["update", "delete"]);
  });
});

describe("world map pins", () => {
  const pin = { entryId: "town", mapEntryId: "region", x: 10, y: 20 };

  it("shows a pin at once and puts it back when refused", async () => {
    let refuse: (error: Error) => void = () => {};
    vi.spyOn(WorldMapsService, "setPin").mockImplementationOnce(
      () => new Promise((_, reject) => (refuse = reject)),
    );
    const placing = store().setPin(pin);
    expect(map().pins.town).toEqual(pin);
    refuse(new Error("refused"));
    await expect(placing).rejects.toThrow("refused");
    expect(map().pins.town).toBeUndefined();
  });
});

describe("world map icons", () => {
  const icon: IWorldMapIcon = {
    id: "camp",
    mapEntryId: "region",
    x: 10,
    y: 20,
    icon: { key: "GiCampfire", color: IconColors.Orange },
    label: "Camp",
  };

  it("shows a new icon at once and drops it when refused", async () => {
    vi.spyOn(WorldMapsService, "createIcon").mockRejectedValueOnce(
      new Error("refused"),
    );
    const adding = store().addIcon(icon);
    expect(map().icons.camp).toEqual(icon);
    await expect(adding).rejects.toThrow("refused");
    expect(map().icons.camp).toBeUndefined();
  });

  it("puts a moved icon back when refused", async () => {
    onIcons([icon], [], true);
    vi.spyOn(WorldMapsService, "updateIcon").mockRejectedValueOnce(
      new Error("refused"),
    );
    const moving = store().updateIcon({ ...icon, x: 30 });
    expect(map().icons.camp.x).toBe(30);
    await expect(moving).rejects.toThrow("refused");
    expect(map().icons.camp).toEqual(icon);
  });

  it("removes icons deleted elsewhere", () => {
    onIcons([icon], [], true);
    onIcons([], ["camp"], false);
    expect(map().icons.camp).toBeUndefined();
  });
});
