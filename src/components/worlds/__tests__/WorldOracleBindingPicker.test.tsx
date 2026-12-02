import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Dialog, DialogBody, DialogHeader } from "ui/components/Dialog";

import type { OracleBinding } from "services/worldFieldDefinitions.service";

import { WorldOracleBindingPicker } from "../WorldOracleBindingPicker";

const givenId = "oracle_rollable:starforged/names/given";
const familyId = "oracle_rollable:starforged/names/family";

const oracles = vi.hoisted(() => ({
  state: {} as Record<string, unknown>,
}));
vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("hooks/useWorldOracles", () => ({
  useWorldOracles: () => oracles.state,
}));
vi.mock("lib/worldOracleTree", () => ({
  buildWorldOracleTree: () => [
    {
      id: "oracle_collection:starforged/names",
      label: "Names",
      children: [
        { id: givenId, label: "Given name" },
        { id: familyId, label: "Family name" },
      ],
    },
  ],
  filterWorldOracleTree: (
    items: { id: string; label: string; children?: unknown[] }[],
    query: string,
  ) =>
    query === "zzz"
      ? []
      : items.map((item) => ({
          ...item,
          children: (item.children as { id: string; label: string }[]).filter(
            (child) => child.label.toLowerCase().includes(query.toLowerCase()),
          ),
        })),
}));

function choice(id: string, label: string) {
  return {
    id,
    label,
    packageId: "starforged",
    packageName: "Starforged",
    oracle: { _id: id } as never,
  };
}

const catalog = {
  tree: {},
  effectivePlayset: { packageIds: ["starforged"] },
  choices: [choice(givenId, "Given name"), choice(familyId, "Family name")],
  replacementMap: {},
  worldReplacementMap: {},
  collisions: {},
  missingPackageIds: [],
};

const binding: OracleBinding = {
  packageId: "starforged",
  oracleId: givenId,
  resolvedOracleId: givenId,
};

beforeEach(() => {
  oracles.state = {
    catalog,
    loading: false,
    error: undefined,
    allPackages: false,
    setAllPackages: vi.fn(),
    retry: vi.fn(),
  };
});

describe("WorldOracleBindingPicker", () => {
  it("shows the bound oracle and removes it", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <WorldOracleBindingPicker
        worldId="world-1"
        value={binding}
        onChange={onChange}
      />,
    );
    const group = screen.getByRole("group", { name: "Oracle" });
    expect(within(group).getByText("Given name")).toBeInTheDocument();
    // The field itself is the button, named by the legend and the value.
    expect(
      within(group).getByRole("button", { name: "Oracle Given name" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.getByRole("checkbox", {
        name: "Use this exact oracle (ignore replacements)",
      }),
    ).not.toBeChecked();
    await user.click(screen.getByRole("button", { name: "Remove oracle" }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("pins the exact oracle when asked", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <WorldOracleBindingPicker
        worldId="world-1"
        value={binding}
        onChange={onChange}
      />,
    );
    await user.click(
      screen.getByRole("checkbox", {
        name: "Use this exact oracle (ignore replacements)",
      }),
    );
    expect(onChange).toHaveBeenCalledWith({ ...binding, exact: true });
  });

  it("chooses an oracle from a searchable tree", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <WorldOracleBindingPicker
        worldId="world-1"
        value={null}
        onChange={onChange}
        label="Rule oracle"
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Remove oracle" }),
    ).not.toBeInTheDocument();
    const choose = within(
      screen.getByRole("group", { name: "Rule oracle" }),
    ).getByRole("button", { name: "Rule oracle Choose an oracle" });
    await user.click(choose);
    expect(choose).toHaveAttribute("aria-expanded", "true");
    expect(
      await screen.findByRole("tree", { name: "Available oracles" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", {
        name: "Include all packages, not just this world's rules",
      }),
    ).not.toBeChecked();

    await user.type(
      screen.getByRole("searchbox", { name: "Find an oracle" }),
      "fam",
    );
    const item = await screen.findByRole("treeitem", {
      name: "Family name",
    });
    await user.click(within(item).getByText("Family name"));
    expect(onChange).toHaveBeenCalledWith({
      packageId: "starforged",
      oracleId: familyId,
      resolvedOracleId: familyId,
    });
    await waitFor(() =>
      expect(screen.queryByRole("tree")).not.toBeInTheDocument(),
    );
    expect(choose).toHaveFocus();
  });

  it("says when no oracle matches, and closes on Cancel", async () => {
    const user = userEvent.setup();
    render(
      <WorldOracleBindingPicker
        worldId="world-1"
        value={null}
        onChange={vi.fn()}
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "Oracle Choose an oracle" }),
    );
    await user.type(
      await screen.findByRole("searchbox", { name: "Find an oracle" }),
      "zzz",
    );
    expect(
      await screen.findByText(
        "No matching oracles. Try another search or include all packages.",
      ),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() =>
      expect(screen.queryByRole("searchbox")).not.toBeInTheDocument(),
    );
  });

  it("closes only the chooser on Escape inside a dialog", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose}>
        <DialogHeader title="Edit field" />
        <DialogBody>
          <WorldOracleBindingPicker
            worldId="world-1"
            value={null}
            onChange={vi.fn()}
          />
        </DialogBody>
      </Dialog>,
    );
    await user.click(
      screen.getByRole("button", { name: "Oracle Choose an oracle" }),
    );
    await screen.findByRole("searchbox", { name: "Find an oracle" });
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("searchbox")).not.toBeInTheDocument(),
    );
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("names a stored oracle that is no longer available", () => {
    render(
      <WorldOracleBindingPicker
        worldId="world-1"
        value={{ ...binding, oracleId: "gone", resolvedOracleId: "gone" }}
        onChange={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Oracle Unavailable oracle" }),
    ).toHaveAttribute("aria-invalid", "true");
    expect(
      screen.getByText(
        "This stored oracle is unavailable. Choose another oracle to repair the binding.",
      ),
    ).toBeInTheDocument();
  });

  it("offers Retry when the oracles fail to load", async () => {
    const user = userEvent.setup();
    oracles.state = { ...oracles.state, catalog: null, error: "Offline" };
    render(
      <WorldOracleBindingPicker
        worldId="world-1"
        value={null}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText("Offline")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Oracle Choose an oracle" }),
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(oracles.state.retry).toHaveBeenCalled();
  });
});
