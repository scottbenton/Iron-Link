import type { Datasworn } from "@datasworn-community/core";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";
import { useWorldOraclesStore } from "stores/worldOracles.store";

import { computeEffectivePlayset } from "lib/effectivePlayset";
import { buildWorldOracleCatalog } from "lib/worldOracleCatalog";

import { TestWrapper } from "tests/TestWrapper";

import { WorldReferenceSidebar } from "../WorldReferenceSidebar";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
// Oracle rows measure their secondary action.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

function oracle(key: string, name: string): Datasworn.OracleRollable {
  return {
    _id: `oracle_rollable:base/names/${key}`,
    _source: { title: "Base" },
    name,
    type: "oracle_rollable",
    oracle_type: "table_text",
    dice: "1d1",
    rows: [{ roll: { min: 1, max: 1 }, text: `${name} result` }],
  } as unknown as Datasworn.OracleRollable;
}

const base = {
  _id: "base",
  title: "Base",
  type: "ruleset",
  oracles: {
    names: {
      _id: "oracle_collection:base/names",
      name: "Names",
      type: "oracle_collection",
      oracle_type: "tables",
      collections: {},
      contents: {
        given: oracle("given", "Given Name"),
        family: oracle("family", "Family Name"),
      },
    },
  },
} as unknown as Datasworn.RulesPackage;

beforeEach(() => {
  useWorldOraclesStore.setState({
    worldId: "world",
    loading: false,
    catalog: buildWorldOracleCatalog(
      { base },
      computeEffectivePlayset([], ["base"]),
    ),
  });
});

afterEach(() => {
  useWorldOraclesStore.getState().reset();
  useAppState.getState().clearAllRolls();
});

function renderSidebar() {
  return render(
    <MemoryRouter initialEntries={["/worlds/world"]}>
      <WorldReferenceSidebar worldId="world" />
    </MemoryRouter>,
    { wrapper: TestWrapper },
  );
}

describe("WorldReferenceSidebar", () => {
  it("rolls outside a game into a roll card, with no game log", async () => {
    const user = userEvent.setup();
    await act(async () => {
      renderSidebar();
    });
    await user.click(screen.getByRole("button", { name: /^Names/ }));
    await user.click(
      screen.getByRole("button", { name: /^(roll )?family name/i }),
    );
    expect(useAppState.getState().visibleRolls).toEqual([
      expect.objectContaining({
        id: undefined,
        roll: expect.objectContaining({ result: "Family Name result" }),
      }),
    ]);
  });
});
