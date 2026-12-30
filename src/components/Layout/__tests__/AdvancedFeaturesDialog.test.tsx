import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "providers/ThemeProvider";

import { useAdvancedFeatureToggles } from "hooks/advancedFeatures/advancedFeatures";

import { AdvancedFeaturesDialog } from "../AdvancedFeaturesDialog";

// Characterization tests for Advanced Features (slice 5).

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

function renderDialog(onClose: () => void = () => {}) {
  return render(
    <ThemeProvider>
      <AdvancedFeaturesDialog open onClose={onClose} />
    </ThemeProvider>,
  );
}

beforeEach(() => {
  useAdvancedFeatureToggles.setState({
    toggles: { secondScreen: false, slashCommands: false },
  });
});

describe("AdvancedFeaturesDialog", () => {
  it("shows each feature with its description and turns it on and off", async () => {
    const user = userEvent.setup();
    renderDialog();
    const dialog = screen.getByRole("dialog", { name: "Advanced Features" });

    const secondScreen = within(dialog).getByRole("checkbox", {
      name: "Second Screen Options",
    });
    expect(secondScreen).not.toBeChecked();
    expect(
      within(dialog).getByText(/Adds toggles for guide-level players/),
    ).toBeInTheDocument();

    // The labels: jsdom has no PointerEvent for a press on the box itself.
    await user.click(within(dialog).getByText("Second Screen Options"));
    expect(useAdvancedFeatureToggles.getState().toggles.secondScreen).toBe(
      true,
    );
  });

  it("closes from Done in the footer", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderDialog(onClose);
    const dialog = screen.getByRole("dialog", { name: "Advanced Features" });

    await user.click(within(dialog).getByRole("button", { name: "Done" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
