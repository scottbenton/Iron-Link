import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PracticeToggle } from "../PracticeToggle";

describe("PracticeToggle", () => {
  it("is a checkbox, named by its label", async () => {
    const onCheckedChange = vi.fn();
    render(
      <PracticeToggle checked={false} onCheckedChange={onCheckedChange} />,
    );

    await userEvent.click(
      screen.getByRole("checkbox", { name: "Practice Rolls" }),
    );
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("marks its box while on, which draws the outline", () => {
    const { container, rerender } = render(
      <PracticeToggle checked={false} onCheckedChange={vi.fn()} />,
    );
    const box = container.firstElementChild;
    expect(box).not.toHaveAttribute("data-checked");

    rerender(<PracticeToggle checked onCheckedChange={vi.fn()} />);
    expect(box).toHaveAttribute("data-checked");
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("explains itself in a popover from its help button", async () => {
    render(
      <PracticeToggle
        checked={false}
        onCheckedChange={vi.fn()}
        label="Practice"
        helpTitle="Practice Rolls"
        helpText="Rolls go nowhere."
      />,
    );

    expect(screen.getByRole("checkbox", { name: "Practice" })).toBeVisible();
    await userEvent.click(
      screen.getByRole("button", { name: "About Practice Rolls" }),
    );
    const popover = await screen.findByRole("dialog", {
      name: "Practice Rolls",
    });
    expect(popover).toHaveAccessibleDescription("Rolls go nowhere.");
  });
});
