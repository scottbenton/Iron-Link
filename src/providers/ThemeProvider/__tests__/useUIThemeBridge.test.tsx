import { act, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useAppColorMode } from "components/Layout/AppSettingsMenu/useAppColorMode";

import { useAppState } from "stores/appState.store";
import {
  colorModeLocalStorageKey,
  useColorModeStore,
} from "stores/colorMode.store";

import { ColorScheme } from "repositories/shared.types";

import { ThemeProvider } from "../ThemeProvider";
import { uiSchemeNames } from "../uiSchemeNames";

const root = document.documentElement;

function preferDark(dark: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: dark && query.includes("prefers-color-scheme: dark"),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  act(() => useColorModeStore.setState({ choice: "system" }));
  localStorage.clear();
  act(() => useAppState.getState().setColorScheme(ColorScheme.Default));
  delete root.dataset.theme;
  delete root.dataset.pandaTheme;
  root.style.colorScheme = "";
});

describe("UI theme bridge", () => {
  it("puts the mode and the app's scheme where the library reads them", () => {
    act(() => useAppState.getState().setColorScheme(ColorScheme.Cinder));
    render(<ThemeProvider>page</ThemeProvider>);
    expect(root.dataset.theme).toBe("light");
    expect(root.style.colorScheme).toBe("light");
    expect(root.dataset.pandaTheme).toBe("cinder");
  });

  it("follows the system into dark mode", async () => {
    preferDark(true);
    render(<ThemeProvider>page</ThemeProvider>);
    await waitFor(() => expect(root.dataset.theme).toBe("dark"));
    expect(root.style.colorScheme).toBe("dark");
  });

  it("follows a scheme change and drops the attribute for Default", () => {
    render(<ThemeProvider>page</ThemeProvider>);
    expect(root.dataset.pandaTheme).toBeUndefined();
    act(() => useAppState.getState().setColorScheme(ColorScheme.Orchid));
    expect(root.dataset.pandaTheme).toBe("orchid");
  });

  it("wears the mode this device chose before", async () => {
    // An earlier build kept the choice per system mode: what to wear while
    // the system is light, and while it is dark.
    preferDark(false);
    localStorage.setItem("mui-color-scheme-light", "dark");
    localStorage.setItem("mui-color-scheme-dark", "dark");
    await act(() => useColorModeStore.persist.rehydrate());
    render(<ThemeProvider>page</ThemeProvider>);
    await waitFor(() => expect(root.dataset.theme).toBe("dark"));
  });

  it("keeps a chosen mode on this device", async () => {
    preferDark(false);
    let setMode: ReturnType<typeof useAppColorMode>["setColorMode"] = () => {};
    function ModeChooser() {
      const { colorMode, setColorMode } = useAppColorMode();
      setMode = setColorMode;
      return <p>Mode {colorMode}</p>;
    }
    const view = render(
      <ThemeProvider>
        <ModeChooser />
      </ThemeProvider>,
    );
    expect(view.getByText("Mode light")).toBeInTheDocument();
    act(() => setMode("dark"));
    await waitFor(() => expect(root.dataset.theme).toBe("dark"));
    expect(view.getByText("Mode dark")).toBeInTheDocument();

    view.unmount();
    delete root.dataset.theme;
    // A fresh load: the page starts on the system mode, then reads the
    // device's choice back.
    const saved = localStorage.getItem(colorModeLocalStorageKey) ?? "";
    act(() => useColorModeStore.setState({ choice: "system" }));
    localStorage.setItem(colorModeLocalStorageKey, saved);
    await act(() => useColorModeStore.persist.rehydrate());
    render(
      <ThemeProvider>
        <ModeChooser />
      </ThemeProvider>,
    );
    await waitFor(() => expect(root.dataset.theme).toBe("dark"));
  });

  it("names a library scheme for every app scheme", () => {
    for (const scheme of Object.values(ColorScheme)) {
      expect(uiSchemeNames[scheme]).toBe(scheme);
    }
  });
});
