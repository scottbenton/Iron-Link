import { act, render } from "@testing-library/react";
import { useLocation } from "react-router";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LayoutPathListener } from "components/Layout/LayoutPathListener";

import { AuthStatus, useAuthStore } from "stores/auth.store";

import NativeAuthCallbackListener from "../NativeAuthCallbackListener";

const deepLink = vi.hoisted(() => ({ urls: null as string[] | null }));

vi.mock("@tauri-apps/plugin-deep-link", () => ({
  getCurrent: () => Promise.resolve(deepLink.urls),
  onOpenUrl: () => Promise.resolve(() => {}),
}));

vi.mock("stores/users.store", () => ({
  useUserNameWithStatus: () => ({ name: "Scott", loading: false }),
  useUsersStore: () => undefined,
}));

let location = "";
function LocationSpy() {
  const { pathname, search } = useLocation();
  location = pathname + search;
  return null;
}

async function renderAt(path: string) {
  await act(async () => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <LayoutPathListener />
        <NativeAuthCallbackListener />
        <LocationSpy />
      </MemoryRouter>,
    );
  });
  // Let the exchange settle and every navigation commit.
  await act(async () => {});
}

describe("NativeAuthCallbackListener", () => {
  beforeEach(() => {
    location = "";
    useAuthStore.setState({
      status: AuthStatus.Unauthenticated,
      uid: undefined,
      token: undefined,
    });
  });

  it("goes on to the continuePath once the code is exchanged", async () => {
    deepLink.urls = ["iron-link://auth?continuePath=%2Fworlds&code=code-1"];
    useAuthStore.setState({
      completeNativeOAuth: async () => {
        // supabase-js reports the new session before the exchange resolves.
        useAuthStore.setState({ status: AuthStatus.Authenticated, uid: "u1" });
      },
    });

    await renderAt("/auth?continuePath=%2Fworlds");

    expect(location).toBe("/worlds");
  });

  it("shows a failed exchange on the auth page", async () => {
    deepLink.urls = ["iron-link://auth?continuePath=%2Fworlds&code=code-2"];
    useAuthStore.setState({
      completeNativeOAuth: () => Promise.reject(new Error("Code expired")),
    });

    await renderAt("/auth");

    expect(location).toBe(
      "/auth?continuePath=%2Fworlds&error=server_error&error_description=Code+expired",
    );
  });
});
