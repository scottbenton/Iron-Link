import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import { useWorldPageTitle } from "../useWorldPageTitle";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

describe("useWorldPageTitle", () => {
  beforeEach(() => {
    useWorldCategoriesStore.setState({
      categories: { factions: { name: "Factions" } as never },
    });
    useWorldEntriesStore.setState((state) => ({
      entryState: {
        ...state.entryState,
        entries: { reach: { name: "Grim Reach" } as never },
      },
    }));
  });

  it("names the destination before the world", () => {
    const title = (view: Parameters<typeof useWorldPageTitle>[0]) =>
      renderHook(() => useWorldPageTitle(view, "Ironlands")).result.current;
    const entry = {
      type: "entry",
      categoryId: "factions",
      entryId: "reach",
    } as const;
    expect(title({ type: "world" })).toBe("Ironlands");
    expect(title({ type: "category", categoryId: "factions" })).toBe(
      "Factions | Ironlands",
    );
    expect(title(entry)).toBe("Grim Reach | Ironlands");
    expect(title({ ...entry, section: "map" })).toBe(
      "Grim Reach Map | Ironlands",
    );
    expect(title({ type: "settings" })).toBe("World Settings | Ironlands");
    // An entry still loading leaves the world's name.
    expect(title({ ...entry, entryId: "unknown" })).toBe("Ironlands");
  });
});
