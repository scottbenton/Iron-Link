import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useWorldEntryLayoutStore } from "stores/worldEntryLayout.store";

import { WorldEntryLayoutToggle } from "../WorldEntryLayoutToggle";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

beforeEach(() => {
  useWorldEntryLayoutStore.setState({
    layouts: {},
    expanded: {},
    closedCards: {},
  });
});

describe("WorldEntryLayoutToggle", () => {
  it("opens a nesting category as a list and remembers the choice", async () => {
    const user = userEvent.setup();
    render(
      <WorldEntryLayoutToggle
        category={{ id: "places", supportsHierarchy: true }}
      />,
    );
    expect(screen.getByRole("group", { name: "Layout" })).toBeInTheDocument();
    const grid = screen.getByRole("button", { name: "Grid view" });
    const list = screen.getByRole("button", { name: "List view" });
    expect(list).toHaveAttribute("aria-pressed", "true");
    expect(grid).toHaveAttribute("aria-pressed", "false");

    await user.click(grid);
    expect(grid).toHaveAttribute("aria-pressed", "true");
    expect(useWorldEntryLayoutStore.getState().layouts).toEqual({
      places: "grid",
    });

    // Pressing the chosen layout again keeps it.
    await user.click(grid);
    expect(grid).toHaveAttribute("aria-pressed", "true");
  });

  it("opens other categories as a grid", () => {
    render(
      <WorldEntryLayoutToggle
        category={{ id: "people", supportsHierarchy: false }}
      />,
    );
    expect(screen.getByRole("button", { name: "Grid view" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
