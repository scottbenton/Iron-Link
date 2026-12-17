import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AppUIProvider } from "providers/AppUIProvider";
import { ThemeProvider } from "providers/ThemeProvider";

import { BaseLayout } from "../BaseLayout";
import { DefaultLayout } from "../DefaultLayout";

// Characterization tests for the app shell (slice 5): what the frame around
// every page offers, whatever draws it.

const auth = vi.hoisted(() => ({
  status: 2,
  uid: "user-1" as string | undefined,
  signOut: vi.fn(),
}));
const users = vi.hoisted(() => ({
  name: "Scott" as string | null,
  setUserName: vi.fn(),
}));

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("stores/auth.store", () => ({
  AuthStatus: { Loading: 0, Unauthenticated: 1, Authenticated: 2 },
  useAuthStatus: () => auth.status,
  useUID: () => auth.uid,
  useAuthStore: (selector: (store: typeof auth) => unknown) => selector(auth),
}));
vi.mock("stores/users.store", () => ({
  useUserNameWithStatus: () => ({ name: users.name, loading: false }),
  useUsersStore: (selector: (store: typeof users) => unknown) =>
    selector(users),
}));
vi.mock("stores/admin.store", () => ({
  useAdminStore: (selector: (store: { isAdmin: boolean }) => unknown) =>
    selector({ isAdmin: false }),
}));
vi.mock("components/datasworn/DataswornDialog", () => ({
  DataswornDialog: () => null,
}));

function renderShell(path: string) {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppUIProvider>
          <Routes>
            <Route element={<BaseLayout />}>
              <Route index element={<h1>Home</h1>} />
              <Route element={<DefaultLayout />}>
                <Route path="/games" element={<h1>Your Games</h1>} />
                <Route path="/reference/*" element={<h1>Reference</h1>} />
                <Route path="/auth" element={<h1>Sign In</h1>} />
              </Route>
            </Route>
          </Routes>
        </AppUIProvider>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

function getMainNav() {
  // The rail's links; a phone's menu holds the same ones in a drawer. CSS
  // decides which shows, and jsdom applies no media or container queries,
  // so hidden elements count.
  return screen.getAllByRole("navigation", { name: "Main", hidden: true })[0];
}

beforeEach(() => {
  vi.clearAllMocks();
  auth.status = 2;
  auth.uid = "user-1";
  users.name = "Scott";
});

describe("app shell", () => {
  it("shows a loading bar until auth settles", () => {
    auth.status = 0;
    renderShell("/games");
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
  });

  it("links signed in people to the app's sections", () => {
    renderShell("/games");
    const nav = getMainNav();
    const links = within(nav).getAllByRole("link", { hidden: true });
    expect(
      links.map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual(
      expect.arrayContaining([
        ["Games", "/games"],
        ["Worlds", "/worlds"],
        ["Homebrew", "/homebrew"],
        ["Reference", "/reference"],
      ]),
    );
    expect(screen.queryByRole("navigation", { name: "Site" })).toBeNull();
    // The phone's bar, which opens the same destinations as a menu.
    expect(
      screen.getByRole("button", {
        name: "Open Navigation Menu",
        hidden: true,
      }),
    ).toBeInTheDocument();
  });

  it("gives signed out people one top bar in place of the rail", () => {
    auth.status = 1;
    auth.uid = undefined;
    renderShell("/reference");

    expect(
      screen.queryByRole("navigation", { name: "Main", hidden: true }),
    ).toBeNull();

    const nav = screen.getByRole("navigation", { name: "Site" });
    expect(within(nav).getByRole("link", { name: "Sign In" })).toHaveAttribute(
      "href",
      "/auth",
    );
    const reference = within(nav).getByRole("link", { name: "Reference" });
    expect(reference).toHaveAttribute("href", "/reference");
    expect(reference).toHaveAttribute("aria-current", "page");
    expect(within(nav).queryByRole("link", { name: "Games" })).toBeNull();
    expect(
      within(nav).getByRole("button", {
        name: /^Switch to (dark|light) mode$/,
      }),
    ).toBeInTheDocument();
    expect(
      within(nav).getByRole("button", { name: "Settings" }),
    ).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Iron Link" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("marks Sign In as current on the sign-in page", () => {
    auth.status = 1;
    auth.uid = undefined;
    renderShell("/auth");
    const nav = screen.getByRole("navigation", { name: "Site" });
    expect(within(nav).getByRole("link", { name: "Sign In" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      within(nav).getByRole("link", { name: "Reference" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("keeps the rail on the home page for someone signed in", () => {
    renderShell("/");
    expect(
      within(getMainNav()).getByRole("link", { name: "Games", hidden: true }),
    ).toHaveAttribute("href", "/games");
    expect(screen.queryByRole("navigation", { name: "Site" })).toBeNull();
  });

  it("draws no navigation of its own on a signed out home page", () => {
    auth.status = 1;
    auth.uid = undefined;
    renderShell("/");
    expect(
      within(screen.getByRole("main")).getByRole("heading", {
        level: 1,
        name: "Home",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: "Main", hidden: true }),
    ).toBeNull();
  });

  it("renders the page inside main, after a skip link to it", () => {
    renderShell("/games");
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main-content");
    expect(
      within(main).getByRole("heading", { level: 1, name: "Your Games" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Skip to Content" }),
    ).toHaveAttribute("href", "#main-content");
  });

  it("skips past the signed out bar to the page's heading", async () => {
    auth.status = 1;
    auth.uid = undefined;
    renderShell("/reference");
    await userEvent.click(
      screen.getByRole("link", { name: "Skip to Content" }),
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Reference" }),
    ).toHaveFocus();
  });

  it("sends signed out people on private pages to sign in", () => {
    auth.status = 1;
    auth.uid = undefined;
    renderShell("/games");
    expect(
      screen.getByRole("heading", { level: 1, name: "Sign In" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("navigation", { name: "Site" })).toHaveLength(1);
  });

  it("asks a signed in person with no name for one", async () => {
    const user = userEvent.setup();
    users.name = null;
    users.setUserName.mockResolvedValue(undefined);
    renderShell("/games");

    const dialog = await screen.findByRole("dialog", { name: "Set your name" });
    const save = within(dialog).getByRole("button", { name: "Save" });
    expect(save).toBeDisabled();

    await user.type(
      within(dialog).getByRole("textbox", { name: "Name" }),
      "  Kai  {Enter}",
    );
    expect(users.setUserName).toHaveBeenCalledWith("user-1", "Kai");
  });
});
