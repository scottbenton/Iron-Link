import { afterEach, describe, expect, it, vi } from "vitest";

// The toggle store imports the game store, which pulls in the Supabase client.
// Re-importing it per test would otherwise create a new client every time.
vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const STORAGE_KEY = "iron-link-advanced-feature-toggles";

async function loadToggles() {
  vi.resetModules();
  const { useAdvancedFeatureToggles } = await import("../advancedFeatures");
  return useAdvancedFeatureToggles.getState().toggles;
}

describe("useAdvancedFeatureToggles persistence", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("defaults every feature to disabled", async () => {
    expect(await loadToggles()).toEqual({
      secondScreen: false,
      slashCommands: false,
    });
  });

  it("fills in features missing from older persisted toggles", async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state: { toggles: {} }, version: 0 }),
    );
    expect(await loadToggles()).toEqual({
      secondScreen: false,
      slashCommands: false,
    });
  });

  it("keeps persisted values for known features", async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        state: { toggles: { secondScreen: true } },
        version: 0,
      }),
    );
    expect(await loadToggles()).toEqual({
      secondScreen: true,
      slashCommands: false,
    });
  });

  it("drops toggles for features that no longer exist", async () => {
    // Worlds was a toggle until it shipped to everyone.
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        state: { toggles: { worlds: false, secondScreen: true } },
        version: 0,
      }),
    );
    expect(await loadToggles()).toEqual({
      secondScreen: true,
      slashCommands: false,
    });
  });

  it("ignores non-boolean persisted values", async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        state: { toggles: { secondScreen: "yes" } },
        version: 0,
      }),
    );
    expect(await loadToggles()).toEqual({
      secondScreen: false,
      slashCommands: false,
    });
  });
});
