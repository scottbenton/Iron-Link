import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { TestWrapper } from "tests/TestWrapper";

import { WorldPageLayout } from "../WorldPageLayout";

const layout = vi.hoisted(() => ({ mobile: false, wide: true }));
vi.mock("ui/hooks/useIsMobile", () => ({ useIsMobile: () => layout.mobile }));
vi.mock("ui/hooks/useBreakpoint", () => ({
  useBreakpoint: () => layout.wide,
}));

function renderLayout() {
  return render(
    <WorldPageLayout
      world={<p>World content</p>}
      reference={({ titled }) => (
        <>
          {titled && <h2>Reference</h2>}
          <p>Oracles</p>
        </>
      )}
    />,
    { wrapper: TestWrapper },
  );
}

beforeEach(() => {
  layout.mobile = false;
  layout.wide = true;
  useGamePageLayoutStore.setState({ referenceCollapsed: false });
});

describe("WorldPageLayout", () => {
  it("keeps Reference in the end sidebar, as a game page does", async () => {
    const user = userEvent.setup();
    renderLayout();
    expect(screen.getByText("World content")).toBeVisible();
    expect(screen.getByText("Oracles")).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 2, name: "Reference" }),
    ).toBeInTheDocument();

    // Collapsing it is the game page's choice too.
    await user.click(screen.getByRole("button", { name: "Collapse Sidebar" }));
    expect(useGamePageLayoutStore.getState().referenceCollapsed).toBe(true);
  });

  it("opens Reference over the world from its rail below 900px", async () => {
    const user = userEvent.setup();
    layout.wide = false;
    renderLayout();
    expect(screen.queryByText("Oracles")).not.toBeVisible();

    await user.click(screen.getByRole("button", { name: "Reference" }));
    expect(screen.getByText("Oracles")).toBeVisible();
  });

  it("gives phones World and Reference tabs", async () => {
    const user = userEvent.setup();
    layout.mobile = true;
    renderLayout();
    expect(screen.getByRole("tab", { name: "World" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("World content")).toBeVisible();
    expect(screen.queryByText("Oracles")).not.toBeVisible();

    await user.click(screen.getByRole("tab", { name: "Reference" }));
    expect(screen.getByRole("tabpanel", { name: "Reference" })).toBeVisible();
    expect(screen.queryByText("World content")).not.toBeVisible();
  });
});
