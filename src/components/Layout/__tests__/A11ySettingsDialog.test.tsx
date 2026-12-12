import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { MotionProvider } from "providers/MotionProvider";
import { ThemeProvider } from "providers/ThemeProvider";

import { useAccessibilityState } from "stores/accessibility.store";
import { useAppState } from "stores/appState.store";

import { A11ySettingsDialog } from "../A11ySettingsDialog";

// Characterization tests for Accessibility Settings (slice 5).

function renderDialog() {
  return render(
    <ThemeProvider>
      <A11ySettingsDialog open onClose={() => {}} />
    </ThemeProvider>,
  );
}

beforeEach(() => {
  useAccessibilityState.setState({
    modifierKey: undefined,
    keybinds: {},
    motion: "system",
  });
  document.documentElement.removeAttribute("data-motion");
});

describe("A11ySettingsDialog", () => {
  it("chooses the modifier key for focus shortcuts", async () => {
    const user = userEvent.setup();
    renderDialog();
    const dialog = screen.getByRole("dialog", {
      name: "Accessibility Settings",
    });
    const group = within(dialog).getByRole("radiogroup", {
      name: "Modifier Key",
    });
    expect(
      within(group).getByRole("radio", { name: "Disabled" }),
    ).toBeChecked();

    // The labels: jsdom has no PointerEvent for a press on the radio itself.
    await user.click(within(group).getByText("Alt/Option"));
    expect(useAccessibilityState.getState().modifierKey).toBe("Alt");

    await user.click(within(group).getByText("Disabled"));
    expect(useAccessibilityState.getState().modifierKey).toBeUndefined();
  });

  it("sets an action's key from the next key pressed", async () => {
    const user = userEvent.setup();
    renderDialog();
    const row = screen.getByRole("row", { name: /Notes Section/ });
    await user.click(
      within(row).getByRole("button", { name: "Set key for Notes Section" }),
    );
    expect(
      within(row).getByRole("button", {
        name: "Listening for Notes Section key",
      }),
    ).toBeInTheDocument();
    expect(useAppState.getState().announcement).toBe(
      "Press a key, Escape to cancel",
    );

    // A modifier alone is skipped; the key is stored by its code.
    await user.keyboard("{Shift}n");
    expect(useAccessibilityState.getState().keybinds["notes-section"]).toBe(
      "KeyN",
    );
    expect(useAppState.getState().announcement).toBe("Key set to N");
    expect(within(row).getByText("N")).toBeInTheDocument();
    expect(
      within(row).getByRole("button", { name: "Set key for Notes Section" }),
    ).toBeInTheDocument();
  });

  it("sets the app's motion and writes it on the page", async () => {
    const user = userEvent.setup();
    render(
      <MotionProvider>
        <A11ySettingsDialog open onClose={() => {}} />
      </MotionProvider>,
    );
    const group = screen.getByRole("radiogroup", { name: "Motion" });
    expect(within(group).getByRole("radio", { name: /System/ })).toBeChecked();

    await user.click(within(group).getByText("Reduced"));
    expect(useAccessibilityState.getState().motion).toBe("reduced");
    expect(document.documentElement.dataset.motion).toBe("reduced");

    await user.click(within(group).getByText("System"));
    expect(document.documentElement.dataset.motion).toBeUndefined();
  });

  it("stops listening on Escape without setting a key or closing", async () => {
    const user = userEvent.setup();
    useAccessibilityState.setState({ keybinds: { "notes-section": "KeyN" } });
    renderDialog();
    const row = screen.getByRole("row", { name: /Notes Section/ });
    const set = within(row).getByRole("button", {
      name: "Set key for Notes Section",
    });
    await user.click(set);

    await user.keyboard("{Escape}");
    expect(useAccessibilityState.getState().keybinds["notes-section"]).toBe(
      "KeyN",
    );
    expect(set).toHaveAccessibleName("Set key for Notes Section");
    expect(
      screen.getByRole("dialog", { name: "Accessibility Settings" }),
    ).toBeInTheDocument();
  });

  it("labels the shortcut table's columns", () => {
    renderDialog();
    const table = screen.getByRole("table", { name: "Keybindings" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((cell) => cell.textContent),
    ).toEqual(["Action", "Key", "Change"]);
  });
});
