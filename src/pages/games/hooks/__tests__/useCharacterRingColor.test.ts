import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useAppThemeStore } from "stores/appTheme.store";

import { ColorScheme } from "repositories/shared.types";

import { useCharacterRingColor } from "../useCharacterRingColor";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const initialAppTheme = useAppThemeStore.getState();

afterEach(() => {
  cleanup();
  useAppThemeStore.setState(initialAppTheme, true);
});

describe("a character portrait's ring colour", () => {
  it("keeps the character's own colour, else the game's", () => {
    useAppThemeStore.setState({ appTheme: ColorScheme.Orchid });
    const { result } = renderHook(() =>
      useCharacterRingColor(ColorScheme.Cinder),
    );

    expect(result.current(ColorScheme.Mystic)).toBe(ColorScheme.Mystic);
    expect(result.current(null)).toBe(ColorScheme.Cinder);
  });

  it("falls back to the viewer's app theme in a game with no colour", () => {
    useAppThemeStore.setState({ appTheme: ColorScheme.Orchid });
    const { result } = renderHook(() => useCharacterRingColor(null));

    expect(result.current(undefined)).toBe(ColorScheme.Orchid);
  });
});
