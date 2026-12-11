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
    const title = (view: Parameters<typeof useWorldPageTitle>[0]) => {
      const { unmount } = renderHook(() =>
        useWorldPageTitle(view, "Ironlands"),
      );
      const name = document.title;
      unmount();
      return name;
    };
    const entry = {
      type: "entry",
      categoryId: "factions",
      entryId: "reach",
    } as const;
    expect(title({ type: "world" })).toBe("Ironlands | Iron Link");
    expect(title({ type: "category", categoryId: "factions" })).toBe(
      "Factions | Ironlands | Iron Link",
    );
    expect(title(entry)).toBe("Grim Reach | Ironlands | Iron Link");
    expect(title({ ...entry, section: "map" })).toBe(
      "Grim Reach Map | Ironlands | Iron Link",
    );
    expect(title({ type: "settings" })).toBe(
      "World Settings | Ironlands | Iron Link",
    );
    // An entry still loading leaves the world's name.
    expect(title({ ...entry, entryId: "unknown" })).toBe(
      "Ironlands | Iron Link",
    );
  });
});
