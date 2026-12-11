import { render } from "@testing-library/react";
import { ReactElement } from "react";
import { MemoryRouter } from "react-router";
import { vi } from "vitest";

import { ConfirmProvider } from "ui/components/ConfirmDialog";

import { useWorldMapsStore } from "stores/worldMaps.store";

import { WorldMapGrid } from "lib/worldMap/grid";

import { TestWrapper } from "tests/TestWrapper";

import {
  IWorldMap,
  IWorldMapIcon,
  IWorldMapPin,
} from "services/worldMaps.service";

import type { WorldNavigation } from "../../worldNavigation";

export function worldMap(overrides: Partial<IWorldMap> = {}): IWorldMap {
  return {
    entryId: "entry-1",
    worldId: "world-1",
    grid: "hex_pointy" as WorldMapGrid,
    hexFlowers: false,
    background: null,
    description: null,
    ...overrides,
  };
}

// The store's actions, as mocks, with one entry's map state loaded. Nothing
// listens to the database.
export function loadMap(
  entryId: string,
  state: {
    loading?: boolean;
    error?: string;
    map?: IWorldMap | null;
    pins?: IWorldMapPin[];
    icons?: IWorldMapIcon[];
  } = {},
) {
  const actions = {
    listenToWorldMap: vi.fn(() => () => {}),
    createMap: vi.fn(() => Promise.resolve()),
    updateMap: vi.fn(() => Promise.resolve()),
    setBackground: vi.fn(() => Promise.resolve()),
    paint: vi.fn(),
    flush: vi.fn(() => Promise.resolve()),
    clearMap: vi.fn(() => Promise.resolve()),
    setPin: vi.fn(() => Promise.resolve()),
    removePin: vi.fn(() => Promise.resolve()),
    addIcon: vi.fn(() => Promise.resolve()),
    updateIcon: vi.fn(() => Promise.resolve()),
    removeIcon: vi.fn(() => Promise.resolve()),
  };
  useWorldMapsStore.setState({
    ...actions,
    maps: {
      [entryId]: {
        loading: state.loading ?? false,
        error: state.error,
        map: state.map === undefined ? null : state.map,
        chunks: {},
        pending: {},
        pins: Object.fromEntries(
          (state.pins ?? []).map((pin) => [pin.entryId, pin]),
        ),
        icons: Object.fromEntries(
          (state.icons ?? []).map((icon) => [icon.id, icon]),
        ),
      },
    },
  });
  return actions;
}

export const navigation: Pick<WorldNavigation, "getLinkProps"> = {
  getLinkProps: (view) => ({
    href: `/worlds/world-1/${view.type === "entry" ? view.entryId : ""}`,
  }),
};

// The viewport measures itself to place pins; jsdom lays nothing out.
export function stubViewportSize() {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(800);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(600);
  // jsdom has no canvas; the map draws nothing.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
}

export function renderMap(ui: ReactElement) {
  return render(
    <TestWrapper>
      <MemoryRouter>
        <ConfirmProvider>{ui}</ConfirmProvider>
      </MemoryRouter>
    </TestWrapper>,
  );
}
