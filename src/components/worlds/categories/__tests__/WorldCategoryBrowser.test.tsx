import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ConfirmProvider } from "ui/components/ConfirmDialog";

import { useWorldStore } from "stores/world.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";
import { useWorldEntryLayoutStore } from "stores/worldEntryLayout.store";

import {
  EditPermissions,
  ReadPermissions,
  WorldPermission,
} from "repositories/shared.types";

import type { IWorldCategory } from "services/worldCategories.service";
import {
  IWorldEntry,
  WorldEntriesService,
} from "services/worldEntries.service";
import { WorldEntryFieldValuesService } from "services/worldEntryFieldValues.service";

import { WorldBrowserRouteFixture } from "./WorldBrowserRouteFixture";
import { WorldEntriesOwnerFixture } from "./WorldEntriesOwnerFixture";
import { category, translate } from "./fixtures";

// The breadcrumbs as one line, each crumb's text separated by a slash (the
// separators are drawn, not text).
function breadcrumbTrail(navigation: HTMLElement) {
  return within(navigation)
    .getAllByRole("listitem")
    .map((item) => item.textContent)
    .join("/");
}

const state = vi.hoisted(() => ({
  categories: {} as Record<string, IWorldCategory>,
  fieldDefinitions: {},
  configurationCustomized: false,
  defaultBindingsReady: true,
  loading: false,
  error: undefined,
  oracle: { loading: false, error: undefined, retry: () => {} },
}));
vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("hooks/useWorldOracles", () => ({
  useWorldOracles: () => state.oracle,
}));
vi.mock("../WorldCategoryFields", () => ({ WorldCategoryFields: () => null }));
vi.mock("stores/worldCategories.store", () => ({
  useWorldCategoriesStore: (selector: (store: typeof state) => unknown) =>
    selector(state),
}));
vi.mock("stores/auth.store", () => ({ useUID: () => "reader" }));
vi.mock("react-i18next", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-i18next")>()),
  useTranslation: () => ({ t: translate }),
}));
beforeEach(() => {
  vi.restoreAllMocks();
  useWorldEntryLayoutStore.setState({
    layouts: {},
    expanded: {},
    closedCards: {},
  });
  state.oracle.loading = false;
  vi.spyOn(
    WorldEntryFieldValuesService,
    "listenToWorldFieldValues",
  ).mockReturnValue(() => {});
  // The owner above every route listens as soon as the world opens.
  vi.spyOn(WorldEntriesService, "listenToWorldEntries").mockReturnValue(
    () => {},
  );
  useWorldStore.setState({ worldPermission: WorldPermission.Viewer });
});

function renderBrowser(
  path = `/worlds/${category.worldId}`,
  props: Parameters<typeof WorldBrowserRouteFixture>[0] & {
    categories?: IWorldCategory[];
  } = {},
) {
  const { categories = [category], ...fixtureProps } = props;
  state.categories = Object.fromEntries(
    categories.map((item) => [item.id, item]),
  );
  return render(
    <ConfirmProvider>
      <MemoryRouter initialEntries={[path]}>
        <WorldEntriesOwnerFixture worldId={category.worldId}>
          <Routes>
            <Route
              path="/worlds/:worldId/*"
              element={<WorldBrowserRouteFixture {...fixtureProps} />}
            />
          </Routes>
        </WorldEntriesOwnerFixture>
      </MemoryRouter>
    </ConfirmProvider>,
  );
}

describe("WorldCategoryBrowser routes", () => {
  it("opens a category link, searches permitted entries, and returns through the shared breadcrumb", async () => {
    const user = userEvent.setup();
    const unsubscribe = vi.fn();
    const listen = vi
      .spyOn(WorldEntriesService, "listenToWorldEntries")
      .mockReturnValue(unsubscribe);
    renderBrowser();
    const folder = screen.getByRole("link", { name: "Locations" });
    expect(folder).toHaveAttribute(
      "href",
      `/worlds/${category.worldId}/categories/${category.id}`,
    );
    await user.click(folder);
    expect(
      breadcrumbTrail(screen.getByRole("navigation", { name: "Breadcrumbs" })),
    ).toBe("Worlds/Ironlands/Locations");
    expect(
      screen.getByRole("heading", { name: "Locations" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Locations settings" }),
    ).toHaveAttribute(
      "href",
      `/worlds/${category.worldId}/settings/categories/${category.id}`,
    );
    expect(listen).toHaveBeenCalledWith(
      "reader",
      category.worldId,
      WorldPermission.Viewer,
      expect.any(Function),
      expect.any(Function),
    );
    act(() =>
      listen.mock.calls[0][3](
        {
          one: {
            id: "one",
            categoryId: category.id,
            name: "Frosthaven",
          } as IWorldEntry,
          two: {
            id: "two",
            categoryId: category.id,
            name: "Winterhall",
          } as IWorldEntry,
        },
        [],
        true,
      ),
    );
    expect(
      screen.queryByRole("button", { name: "Frosthaven" }),
    ).not.toBeInTheDocument();
    await user.type(
      screen.getByRole("searchbox", { name: "Filter Locations" }),
      "FROST",
    );
    expect(screen.getByText("Frosthaven")).toBeInTheDocument();
    expect(screen.queryByText("Winterhall")).not.toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Ironlands" }));
    expect(screen.getByRole("link", { name: "Locations" })).toBeInTheDocument();
    expect(unsubscribe).not.toHaveBeenCalled();
  });
  it("loads a category destination directly and reports deleted or foreign categories", () => {
    vi.spyOn(WorldEntriesService, "listenToWorldEntries").mockReturnValue(
      vi.fn(),
    );
    const view = renderBrowser(
      `/worlds/${category.worldId}/categories/${category.id}`,
    );
    expect(
      screen.getByRole("heading", { name: "Locations" }),
    ).toBeInTheDocument();
    view.unmount();
    renderBrowser(`/worlds/${category.worldId}/categories/foreign`, {
      categories: [{ ...category, id: "foreign", worldId: "other-world" }],
    });
    expect(
      screen.getByText("This category is no longer available."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to world" })).toHaveAttribute(
      "href",
      `/worlds/${category.worldId}`,
    );
    expect(
      screen.queryByRole("searchbox", { name: "Filter Locations" }),
    ).not.toBeInTheDocument();
  });
  it("keeps add disabled during unavailable editor configuration and hides it for readers", () => {
    state.oracle.loading = true;
    const view = renderBrowser(undefined, {
      permission: WorldPermission.Owner,
    });
    // A toolbar button stays focusable while unavailable, so it is
    // aria-disabled rather than disabled.
    expect(
      screen.getByRole("button", { name: "Add category" }),
    ).toHaveAttribute("aria-disabled", "true");
    view.unmount();
    renderBrowser();
    expect(
      screen.queryByRole("button", { name: "Add category" }),
    ).not.toBeInTheDocument();
  });
  it("opens an entry from its row and names it in the breadcrumbs", async () => {
    const user = userEvent.setup();
    const unsubscribe = vi.fn();
    const listen = vi
      .spyOn(WorldEntriesService, "listenToWorldEntries")
      .mockReturnValue(unsubscribe);
    renderBrowser(`/worlds/${category.worldId}/categories/${category.id}`);
    act(() =>
      listen.mock.calls[0][3](
        {
          one: {
            id: "one",
            categoryId: category.id,
            name: "Frosthaven",
            parentEntryId: null,
          } as IWorldEntry,
        },
        [],
        true,
      ),
    );
    await user.click(screen.getByRole("link", { name: "Frosthaven" }));
    const breadcrumbs = screen.getByRole("navigation", { name: "Breadcrumbs" });
    expect(breadcrumbTrail(breadcrumbs)).toBe(
      "Worlds/Ironlands/Locations/Frosthaven",
    );
    expect(
      within(breadcrumbs).getByRole("link", { name: "Locations" }),
    ).toHaveAttribute(
      "href",
      `/worlds/${category.worldId}/categories/${category.id}`,
    );
    expect(
      screen.getByRole("heading", { name: "Frosthaven" }),
    ).toBeInTheDocument();
    // Moving from the list to an entry keeps the same subscription.
    expect(listen).toHaveBeenCalledOnce();
    expect(unsubscribe).not.toHaveBeenCalled();
  });
  it("keeps entries loaded when leaving and returning to a category or entry", async () => {
    const user = userEvent.setup();
    const unsubscribe = vi.fn();
    const listen = vi
      .spyOn(WorldEntriesService, "listenToWorldEntries")
      .mockReturnValue(unsubscribe);
    renderBrowser(`/worlds/${category.worldId}/categories/${category.id}`);
    act(() =>
      listen.mock.calls[0][3](
        {
          one: {
            id: "one",
            categoryId: category.id,
            name: "Frosthaven",
            parentEntryId: null,
          } as IWorldEntry,
        },
        [],
        true,
      ),
    );
    await user.click(screen.getByRole("link", { name: "Frosthaven" }));
    await user.click(screen.getByRole("link", { name: "Ironlands" }));
    await user.click(screen.getByRole("link", { name: "Locations" }));
    // Returning shows the loaded entries straight away.
    expect(
      screen.getByRole("link", { name: "Frosthaven" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Frosthaven" }));
    expect(
      screen.getByRole("heading", { name: "Frosthaven" }),
    ).toBeInTheDocument();
    expect(listen).toHaveBeenCalledOnce();
    expect(unsubscribe).not.toHaveBeenCalled();
    expect(useWorldEntriesStore.getState().entryState.loading).toBe(false);
  });
  it("names loading and unavailable entries in the breadcrumbs", () => {
    const listen = vi
      .spyOn(WorldEntriesService, "listenToWorldEntries")
      .mockReturnValue(vi.fn());
    renderBrowser(
      `/worlds/${category.worldId}/categories/${category.id}/entries/gone`,
    );
    const breadcrumbs = screen.getByRole("navigation", { name: "Breadcrumbs" });
    expect(breadcrumbTrail(breadcrumbs)).toBe(
      "Worlds/Ironlands/Locations/Loading entry…",
    );
    act(() => listen.mock.calls[0][3]({}, [], true));
    expect(breadcrumbTrail(breadcrumbs)).toBe(
      "Worlds/Ironlands/Locations/Entry unavailable",
    );
    expect(
      screen.getByText(
        "This entry was deleted, or you do not have access to it.",
      ),
    ).toBeInTheDocument();
  });
  it("creates an entry straight away and opens it with its name selected, never as unavailable", async () => {
    const user = userEvent.setup();
    useWorldStore.setState({ worldPermission: WorldPermission.Player });
    const listen = vi
      .spyOn(WorldEntriesService, "listenToWorldEntries")
      .mockReturnValue(vi.fn());
    const create = vi
      .spyOn(WorldEntriesService, "addWorldEntry")
      .mockResolvedValue("fresh");
    renderBrowser(`/worlds/${category.worldId}/categories/${category.id}`, {
      permission: WorldPermission.Player,
    });
    act(() => listen.mock.calls[0][3]({}, [], true));
    await user.click(screen.getByRole("button", { name: "Create entry" }));
    expect(create).toHaveBeenCalledWith(
      "reader",
      category.worldId,
      category.id,
      "Untitled",
      ReadPermissions.AllPlayers,
      EditPermissions.AllPlayers,
      undefined,
    );
    // The insert has not arrived yet: the page waits rather than saying the
    // entry is unavailable.
    expect(
      await screen.findByRole("progressbar", { name: "Loading entry…" }),
    ).toBeInTheDocument();
    expect(
      breadcrumbTrail(screen.getByRole("navigation", { name: "Breadcrumbs" })),
    ).toBe("Worlds/Ironlands/Locations/Loading entry…");
    expect(screen.queryByText("Entry unavailable")).not.toBeInTheDocument();
    act(() =>
      listen.mock.calls[0][3](
        {
          fresh: {
            id: "fresh",
            categoryId: category.id,
            name: "Untitled",
            authorId: "reader",
            readPermissions: ReadPermissions.AllPlayers,
            editPermissions: EditPermissions.AllPlayers,
          } as IWorldEntry,
        },
        [],
        false,
      ),
    );
    const name = screen.getByRole("textbox", { name: "Name" });
    expect(name).toHaveFocus();
    expect((name as HTMLInputElement).selectionStart).toBe(0);
    expect((name as HTMLInputElement).selectionEnd).toBe("Untitled".length);
  });
  it("browses into places, with each ancestor going back to its Places, and creates a place inside", async () => {
    // Folder cards open into Places; the default list opens them in place.
    useWorldEntryLayoutStore.getState().setLayout(category.id, "grid");
    const user = userEvent.setup();
    useWorldStore.setState({ worldPermission: WorldPermission.Player });
    const listen = vi
      .spyOn(WorldEntriesService, "listenToWorldEntries")
      .mockReturnValue(vi.fn());
    const create = vi
      .spyOn(WorldEntriesService, "addWorldEntry")
      .mockResolvedValue("fresh");
    renderBrowser(`/worlds/${category.worldId}/categories/${category.id}`, {
      permission: WorldPermission.Player,
    });
    const place = (id: string, name: string, parentEntryId: string | null) =>
      ({ id, categoryId: category.id, name, parentEntryId }) as IWorldEntry;
    act(() =>
      listen.mock.calls[0][3](
        {
          region: place("region", "The Hinterlands", null),
          town: place("town", "Kingsmark", "region"),
          keep: place("keep", "Kingsmark Keep", "town"),
        },
        [],
        true,
      ),
    );
    await user.click(screen.getByRole("link", { name: /^The Hinterlands/ }));
    await user.click(screen.getByRole("link", { name: /^Kingsmark/ }));
    expect(screen.getByRole("link", { name: "Places 1" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await user.click(screen.getByRole("link", { name: "Kingsmark Keep" }));
    const breadcrumbs = screen.getByRole("navigation", { name: "Breadcrumbs" });
    expect(breadcrumbTrail(breadcrumbs)).toBe(
      "Worlds/Ironlands/Locations/The Hinterlands/Kingsmark/Kingsmark Keep",
    );
    await user.click(
      within(breadcrumbs).getByRole("link", { name: "The Hinterlands" }),
    );
    // The entry's page has no strip of actions; Places carry their own.
    expect(screen.queryByRole("toolbar", { name: "World actions" })).toBeNull();
    const places = screen.getByRole("region", {
      name: "Places in The Hinterlands",
    });
    await user.click(
      within(places).getByRole("button", { name: "Create a place here" }),
    );
    expect(create).toHaveBeenCalledWith(
      "reader",
      category.worldId,
      category.id,
      "Untitled",
      ReadPermissions.AllPlayers,
      EditPermissions.AllPlayers,
      "region",
    );
  });
  it("offers Create entry to anyone who can write to the world", () => {
    vi.spyOn(WorldEntriesService, "listenToWorldEntries").mockReturnValue(
      vi.fn(),
    );
    const path = `/worlds/${category.worldId}/categories/${category.id}`;
    const view = renderBrowser(path, { permission: WorldPermission.Player });
    expect(
      screen.getByRole("button", { name: "Create entry" }),
    ).toBeInTheDocument();
    view.unmount();
    renderBrowser(path);
    expect(
      screen.queryByRole("button", { name: "Create entry" }),
    ).not.toBeInTheDocument();
  });
});
