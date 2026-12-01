import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { toast } from "ui/components/Toast";

import { TestWrapper } from "tests/TestWrapper";

import { WorldsService } from "services/worlds.service";

import { CreateWorldForm } from "../CreateWorldForm";

// Characterization tests for creating a world (slice 17): picking a setting
// prefills the name until the reader types their own, the name is trimmed,
// and inside a game only settings the game's rules cover are offered.

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const createWorld = vi.spyOn(WorldsService, "createWorld");

beforeEach(() => {
  createWorld.mockReset();
});

function renderForm(props: Partial<Parameters<typeof CreateWorldForm>[0]>) {
  const onCreated = vi.fn();
  const onCancel = vi.fn();
  render(
    <TestWrapper>
      <CreateWorldForm onCreated={onCreated} onCancel={onCancel} {...props} />
    </TestWrapper>,
  );
  return { onCreated, onCancel };
}

const nameField = () => screen.getByRole("textbox", { name: "World Name" });
const createButton = () => screen.getByRole("button", { name: "Create World" });

describe("CreateWorldForm", () => {
  it("offers every setting and a blank world, and waits for a choice", () => {
    renderForm({});

    expect(
      screen.getByRole("heading", { level: 2, name: "Choose a Setting" }),
    ).toBeInTheDocument();
    const group = screen.getByRole("radiogroup", { name: "Choose a Setting" });
    expect(group).toBeInTheDocument();
    expect(
      screen.getAllByRole("radio").map((radio) => radio.textContent),
    ).toEqual([
      expect.stringContaining("The Ironlands"),
      expect.stringContaining("The Forge"),
      expect.stringContaining("The Sundered Isles"),
      expect.stringContaining("Santa Maria"),
      expect.stringContaining("Blank World"),
    ]);
    expect(createButton()).toBeDisabled();
  });

  it("prefills the setting's name until the reader types their own", async () => {
    const user = userEvent.setup();
    renderForm({});

    await user.click(screen.getByRole("radio", { name: "The Forge" }));
    expect(screen.getByRole("radio", { name: "The Forge" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(nameField()).toHaveValue("The Forge");

    await user.click(screen.getByRole("radio", { name: "The Ironlands" }));
    expect(nameField()).toHaveValue("The Ironlands");

    // A blank world has no name of its own to offer.
    await user.click(screen.getByRole("radio", { name: "Blank World" }));
    expect(nameField()).toHaveValue("");

    await user.type(nameField(), "Ashfall");
    await user.click(screen.getByRole("radio", { name: "The Forge" }));
    expect(nameField()).toHaveValue("Ashfall");
  });

  it("creates the world with a trimmed name and its setting", async () => {
    const user = userEvent.setup();
    createWorld.mockResolvedValue("new-world");
    const { onCreated } = renderForm({});

    await user.click(screen.getByRole("radio", { name: "The Forge" }));
    await user.clear(nameField());
    await user.type(nameField(), "  Ember Reach  ");
    await user.click(createButton());

    expect(createWorld).toHaveBeenCalledWith(
      "Ember Reach",
      "world:starforged/forge",
    );
    await vi.waitFor(() => expect(onCreated).toHaveBeenCalledWith("new-world"));
  });

  it("creates a blank world with no setting and needs a name", async () => {
    const user = userEvent.setup();
    createWorld.mockResolvedValue("blank");
    renderForm({});

    await user.click(screen.getByRole("radio", { name: "Blank World" }));
    expect(createButton()).toBeDisabled();
    await user.type(nameField(), "   ");
    expect(createButton()).toBeDisabled();
    await user.type(nameField(), "Nowhere{Enter}");

    expect(createWorld).toHaveBeenCalledWith("Nowhere", undefined);
  });

  it("says so when creating fails, and lets the reader try again", async () => {
    const user = userEvent.setup();
    const showError = vi.spyOn(toast, "error");
    createWorld.mockRejectedValue(new Error("offline"));
    const { onCreated } = renderForm({});

    await user.click(screen.getByRole("radio", { name: "The Forge" }));
    await user.click(createButton());

    await vi.waitFor(() =>
      expect(showError).toHaveBeenCalledWith(
        "An error occurred",
        expect.anything(),
      ),
    );
    expect(createButton()).toBeEnabled();
    expect(onCreated).not.toHaveBeenCalled();
  });

  it("can be cancelled", async () => {
    const user = userEvent.setup();
    const { onCancel } = renderForm({});

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalled();
  });

  it("offers only the settings a game's rules cover", () => {
    renderForm({
      onCancel: undefined,
      creationGame: {
        rulesets: { starforged: true, classic: false },
        expansions: { starforged: { sundered_isles: false } },
        playset: {},
      },
    });

    expect(
      screen.getAllByRole("radio").map((radio) => radio.textContent),
    ).toEqual([
      expect.stringContaining("The Forge"),
      expect.stringContaining("Blank World"),
    ]);
    expect(
      screen.queryByRole("button", { name: "Cancel" }),
    ).not.toBeInTheDocument();
  });
});
