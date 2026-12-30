import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { RollCard } from "../RollCard";
import { withstandDamageMissMatch } from "../RollCard.fixtures";

describe("a practice RollCard", () => {
  it("carries the practice outline's mark, and other cards do not", () => {
    const { container, rerender } = render(
      <RollCard roll={withstandDamageMissMatch} practice />,
    );
    expect(container.firstElementChild).toHaveAttribute("data-practice");

    rerender(<RollCard roll={withstandDamageMissMatch} />);
    expect(container.firstElementChild).not.toHaveAttribute("data-practice");
  });
});

describe("RollCard actions", () => {
  it("keeps the common actions in the row and the rest in its menu", async () => {
    const user = userEvent.setup();
    const reroll = vi.fn();
    render(
      <RollCard
        roll={withstandDamageMissMatch}
        actions={[
          { id: "copy", label: "Copy", onClick: vi.fn() },
          { id: "reroll", label: "Reroll", onClick: reroll, inMenu: true },
          {
            id: "delete",
            label: "Delete",
            onClick: vi.fn(),
            inMenu: true,
            tone: "danger",
          },
        ]}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Copy Withstand Damage" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reroll" })).toBeNull();

    await user.click(
      screen.getByRole("button", {
        name: "More actions for Withstand Damage",
      }),
    );
    expect(
      await screen.findByRole("menuitem", { name: "Delete" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("menuitem", { name: "Reroll" }));
    expect(reroll).toHaveBeenCalledOnce();
  });

  it.each(["default", "compact"] as const)(
    "shows an action's done label, named by the roll, once it works (%s)",
    async (variant) => {
      const user = userEvent.setup();
      render(
        <RollCard
          roll={withstandDamageMissMatch}
          variant={variant}
          actions={[
            {
              id: "send",
              label: "Send to Note",
              doneLabel: "Sent",
              icon: <svg />,
              onClick: () => true,
            },
          ]}
        />,
      );
      await user.click(
        screen.getByRole("button", { name: "Send to Note Withstand Damage" }),
      );
      expect(
        await screen.findByRole("button", {
          name: "Sent Withstand Damage",
        }),
      ).toHaveFocus();
    },
  );

  it("moves focus on when a used action goes from the row", async () => {
    const user = userEvent.setup();
    const copy = { id: "copy", label: "Copy", onClick: vi.fn() };
    const burn = { id: "burn", label: "Burn Momentum", onClick: vi.fn() };
    const { rerender } = render(
      <RollCard roll={withstandDamageMissMatch} actions={[copy, burn]} />,
    );
    await user.click(
      screen.getByRole("button", { name: "Burn Momentum Withstand Damage" }),
    );
    rerender(<RollCard roll={withstandDamageMissMatch} actions={[copy]} />);
    expect(
      screen.getByRole("button", { name: "Copy Withstand Damage" }),
    ).toHaveFocus();
  });
});
