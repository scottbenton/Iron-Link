import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TestWrapper } from "tests/TestWrapper";

import { WorldPanel } from "../WorldPanel";

// Characterization tests for the world panel (slice 17): progress until this
// world's data is in the store, then the workspace, a deleted world, or why
// the world could not be loaded.

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const mocks = vi.hoisted(() => ({
  state: {} as Record<string, unknown>,
}));

vi.mock("stores/world.store", () => ({
  useListenToWorld: () => {},
  useWorldStore: (selector: (state: unknown) => unknown) =>
    selector(mocks.state),
}));
vi.mock("stores/worldCategories.store", () => ({
  useListenToWorldConfiguration: () => {},
}));
vi.mock("stores/worldEntries.store", () => ({
  useListenToWorldEntries: () => {},
}));
vi.mock("stores/worldOracles.store", () => ({
  useListenToWorldOracles: () => {},
}));
vi.mock("../WorldWorkspace", () => ({
  WorldWorkspace: (props: { world: { name: string } }) => (
    <p>Workspace for {props.world.name}</p>
  ),
}));

const navigation = {
  view: { type: "world" as const },
  navigate: () => {},
  getLinkProps: () => ({ href: "#" }),
};

function renderPanel() {
  render(
    <TestWrapper>
      <WorldPanel worldId="w" navigation={navigation} />
    </TestWrapper>,
  );
}

beforeEach(() => {
  mocks.state = {
    worldId: "w",
    world: { id: "w", name: "Ashfall" },
    loading: false,
    error: undefined,
    worldDeleted: false,
    worldPermission: "owner",
  };
});

describe("WorldPanel", () => {
  it("shows the workspace once the world has loaded", () => {
    renderPanel();
    expect(screen.getByText("Workspace for Ashfall")).toBeInTheDocument();
  });

  it.each([
    ["another world is in the store", { worldId: "other" }],
    ["the world is loading", { loading: true }],
    ["the stored world is stale", { world: { id: "other", name: "Old" } }],
  ])("shows progress while %s", (_, state) => {
    Object.assign(mocks.state, state);
    renderPanel();
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(screen.queryByText(/Workspace for/)).not.toBeInTheDocument();
  });

  it("says when the world has been deleted", () => {
    mocks.state.worldDeleted = true;
    renderPanel();
    expect(screen.getByText("World Deleted")).toBeInTheDocument();
    expect(
      screen.getByText("This world has been deleted."),
    ).toBeInTheDocument();
  });

  it("says why the world could not be loaded", () => {
    mocks.state.error = "You don't have access to this world.";
    renderPanel();
    expect(
      screen.getByText("You don't have access to this world."),
    ).toBeInTheDocument();
  });

  it("says when the world is missing without a reason", () => {
    mocks.state.world = undefined;
    renderPanel();
    expect(screen.getByText("Failed to load this world.")).toBeInTheDocument();
  });
});
