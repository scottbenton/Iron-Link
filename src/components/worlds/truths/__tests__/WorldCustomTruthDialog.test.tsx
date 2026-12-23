import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TestWrapper } from "tests/TestWrapper";

import { WorldCustomTruthDialog } from "../WorldCustomTruthDialog";

// Characterization tests for writing a truth of the Guides' own (slice 17):
// a description is required, both fields are trimmed, and a failed save keeps
// the dialog open.

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

function renderDialog(
  onSave: (description: string, questStarter: string) => Promise<void>,
  initial = { description: "", questStarter: "" },
) {
  const onClose = vi.fn();
  render(
    <TestWrapper>
      <WorldCustomTruthDialog
        truthName="Cataclysm"
        initialDescription={initial.description}
        initialQuestStarter={initial.questStarter}
        onClose={onClose}
        onSave={onSave}
      />
    </TestWrapper>,
  );
  const dialog = screen.getByRole("dialog", {
    name: "Write your own truth: Cataclysm",
  });
  return {
    onClose,
    dialog,
    description: within(dialog).getByRole("textbox", { name: /Description/ }),
    questStarter: within(dialog).getByRole("textbox", {
      name: "Quest starter",
    }),
    save: within(dialog).getByRole("button", { name: "Save" }),
  };
}

describe("WorldCustomTruthDialog", () => {
  it("needs a description and saves both fields trimmed", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn(() => Promise.resolve());
    const { onClose, description, questStarter, save } = renderDialog(onSave);

    await vi.waitFor(() => expect(description).toHaveFocus());
    expect(description).toBeRequired();
    expect(
      screen.getByText("Everyone in the world reads this."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Guide only. Players never see this."),
    ).toBeInTheDocument();
    expect(save).toBeDisabled();

    await user.type(description, "   ");
    expect(save).toBeDisabled();
    await user.type(description, "We burned it.  ");
    await user.type(questStarter, "  Find the spark.  ");
    await user.click(save);

    expect(onSave).toHaveBeenCalledWith("We burned it.", "Find the spark.");
    await vi.waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("opens with what was written before", () => {
    const { description, questStarter } = renderDialog(
      () => Promise.resolve(),
      { description: "Old truth", questStarter: "Old quest" },
    );
    expect(description).toHaveValue("Old truth");
    expect(questStarter).toHaveValue("Old quest");
  });

  it("stays open, and can save again, when the save fails", async () => {
    const user = userEvent.setup();
    let reject: () => void = () => {};
    const onSave = vi.fn(
      () =>
        new Promise<void>((_, fail) => {
          reject = () => fail(new Error("nope"));
        }),
    );
    const { onClose, dialog, description } = renderDialog(onSave);

    await user.type(description, "A truth");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    // A busy button stays focusable, so it is aria-disabled rather than
    // disabled.
    expect(
      within(dialog).getByRole("button", { name: "Saving" }),
    ).toHaveAttribute("aria-disabled", "true");

    reject();
    expect(
      await within(dialog).findByRole("button", { name: "Save" }),
    ).toBeEnabled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("closes on Cancel without saving", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn(() => Promise.resolve());
    const { onClose, dialog } = renderDialog(onSave);

    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
  });
});
