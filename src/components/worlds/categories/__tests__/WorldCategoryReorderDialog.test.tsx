import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { WorldCategoryReorderDialog } from "../WorldCategoryReorderDialog";
import { category } from "./fixtures";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const places = category;
const people = { ...category, id: "people", name: "People", sortOrder: 1 };

describe("WorldCategoryReorderDialog", () => {
  it("lists each category with its own handle and saves a keyboard move", async () => {
    const user = userEvent.setup();
    const onReorder = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();
    render(
      <WorldCategoryReorderDialog
        categories={[places, people]}
        disabled={false}
        onReorder={onReorder}
        onClose={onClose}
      />,
    );
    const dialog = screen.getByRole("dialog", { name: "Reorder categories" });
    expect(within(dialog).getByText("Locations")).toBeInTheDocument();
    expect(within(dialog).getByText("People")).toBeInTheDocument();
    expect(
      within(dialog).queryByRole("link", { name: "People" }),
    ).not.toBeInTheDocument();

    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function (this: HTMLElement) {
        const top = this.textContent?.startsWith("People") ? 100 : 0;
        return {
          top,
          bottom: top + 48,
          left: 0,
          right: 300,
          width: 300,
          height: 48,
          x: 0,
          y: top,
          toJSON: () => ({}),
        };
      },
    );
    // The dialog moves focus into itself just after opening; wait for it so
    // that move does not take focus back from the handle.
    await waitFor(() =>
      expect(dialog).toContainElement(document.activeElement as HTMLElement),
    );
    within(dialog).getByRole("button", { name: "Reorder People" }).focus();
    await user.keyboard("[Space]");
    await user.keyboard("[ArrowUp]");
    await user.keyboard("[Space]");
    await waitFor(() =>
      expect(onReorder).toHaveBeenCalledWith(["people", places.id]),
    );

    await user.click(within(dialog).getByRole("button", { name: "Done" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("moves a category from its handle's menu", async () => {
    const user = userEvent.setup();
    const onReorder = vi.fn().mockResolvedValue(undefined);
    render(
      <WorldCategoryReorderDialog
        categories={[places, people]}
        disabled={false}
        onReorder={onReorder}
        onClose={vi.fn()}
      />,
    );
    const dialog = screen.getByRole("dialog", { name: "Reorder categories" });
    await user.click(
      within(dialog).getByRole("button", { name: "Reorder People" }),
    );
    await user.click(
      await screen.findByRole("menuitem", { name: "Move to Top" }),
    );
    expect(onReorder).toHaveBeenCalledWith(["people", places.id]);
  });

  it("locks the handles while saving is unavailable", () => {
    render(
      <WorldCategoryReorderDialog
        categories={[places, people]}
        disabled
        onReorder={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Reorder Locations" }),
    ).toBeDisabled();
  });
});
