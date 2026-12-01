import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TestWrapper } from "tests/TestWrapper";

import { WorldReferenceSidebar } from "../WorldReferenceSidebar";

// Characterization tests for the world's Reference (slice 17): its heading,
// progress while the oracles load, a failure with Retry, and the oracle tree
// once the world's rules are in place.

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const mocks = vi.hoisted(() => ({
  oracles: {
    catalog: null as unknown,
    error: undefined as string | undefined,
    retry: vi.fn(),
  },
  setActiveRules: vi.fn(),
}));

vi.mock("hooks/useWorldOracles", () => ({
  useWorldOracles: () => mocks.oracles,
}));
vi.mock("lib/worldReference", () => ({
  getCategoryBoundOracles: () => [],
  getWorldReferenceRules: () => ({ tree: {}, playset: {} }),
}));
vi.mock("stores/dataswornTree.store", () => ({
  useDataswornTreeStore: (selector: (state: unknown) => unknown) =>
    selector({ setActiveRules: mocks.setActiveRules }),
}));
vi.mock("stores/world.store", () => ({
  useWorldPermission: () => "owner",
}));
vi.mock("stores/worldCategories.store", () => ({
  useWorldCategoriesStore: (selector: (state: unknown) => unknown) =>
    selector({ worldId: "w", fieldDefinitions: {} }),
}));
vi.mock("components/datasworn/OracleTree", () => ({
  OracleTree: () => <p>Oracle tree</p>,
}));

beforeEach(() => {
  mocks.oracles = { catalog: null, error: undefined, retry: vi.fn() };
  mocks.setActiveRules.mockClear();
});

function renderSidebar(props: { titled?: boolean } = {}) {
  render(
    <TestWrapper>
      <WorldReferenceSidebar worldId="w" {...props} />
    </TestWrapper>,
  );
}

describe("WorldReferenceSidebar states", () => {
  it("shows progress while the oracles load", () => {
    renderSidebar();
    expect(
      screen.getByRole("progressbar", { name: "Loading oracles" }),
    ).toBeInTheDocument();
  });

  it("offers Retry when the oracles could not be loaded", async () => {
    mocks.oracles.error = "The oracles could not be loaded.";
    renderSidebar();
    expect(
      screen.getByText("The oracles could not be loaded."),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(mocks.oracles.retry).toHaveBeenCalled();
  });

  it("shows the oracle tree once the world's rules are in place", () => {
    mocks.oracles.catalog = {};
    renderSidebar();
    expect(mocks.setActiveRules).toHaveBeenCalled();
    expect(screen.getByText("Oracle tree")).toBeInTheDocument();
  });

  it("adds a heading only for a phone's tab panel, which has none of its own", () => {
    renderSidebar();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    cleanup();
    renderSidebar({ titled: true });
    expect(
      screen.getByRole("heading", { level: 2, name: "Reference" }),
    ).toBeInTheDocument();
  });
});
