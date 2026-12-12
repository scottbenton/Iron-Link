import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { TestWrapper } from "tests/TestWrapper";

import { GameLayoutDialog } from "../GameLayoutDialog";
import { GameLayoutChoice, GameLogColumn } from "../gameLayoutTypes";

const columnNames = { start: "Character", main: "Notes", end: "Reference" };

// The dialog as a game page opens it, where each choice applies at once.
function GamePageDialog(props: {
  layout: GameLayoutChoice;
  column: GameLogColumn;
}) {
  const [layout, setLayout] = useState(props.layout);
  const [column, setColumn] = useState(props.column);
  return (
    <GameLayoutDialog
      open
      onClose={() => {}}
      value={layout}
      onValueChange={setLayout}
      gameLog={{ column, columnNames, onColumnChange: setColumn }}
    />
  );
}

function gameLogRadio(name: string) {
  const group = screen.getByRole("radiogroup", { name: "Game Log" });
  return within(group).getByRole("radio", { name });
}

describe("GameLayoutDialog's Game Log choice", () => {
  it("is left out where there is no Game Log to move", () => {
    render(
      <GameLayoutDialog
        open
        onClose={() => {}}
        value="notesFirst"
        onValueChange={() => {}}
      />,
      { wrapper: TestWrapper },
    );
    expect(
      screen.getByRole("dialog", { name: "Game Layout" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("radiogroup", { name: "Game Log" })).toBeNull();
  });

  it("names the columns and checks the one holding the log", () => {
    render(<GamePageDialog layout="notesFirst" column="end" />, {
      wrapper: TestWrapper,
    });
    expect(
      screen.getByRole("radiogroup", { name: "Game Log" }),
    ).toHaveAccessibleDescription("The column the Game Log is in.");
    expect(gameLogRadio("Character")).not.toBeChecked();
    expect(gameLogRadio("Notes")).not.toBeChecked();
    expect(gameLogRadio("Reference")).toBeChecked();
  });

  it("reports the column chosen", async () => {
    const onColumnChange = vi.fn();
    render(
      <GameLayoutDialog
        open
        onClose={() => {}}
        value="notesFirst"
        onValueChange={() => {}}
        gameLog={{ column: "end", columnNames, onColumnChange }}
      />,
      { wrapper: TestWrapper },
    );
    await userEvent.click(gameLogRadio("Notes"));
    expect(onColumnChange).toHaveBeenCalledWith("main");
  });

  it("is disabled in Sheet First, with Reference checked and the reason", () => {
    render(<GamePageDialog layout="sheetFirst" column="main" />, {
      wrapper: TestWrapper,
    });
    expect(
      screen.getByRole("radiogroup", { name: "Game Log" }),
    ).toHaveAccessibleDescription(
      "The Game Log stays in the Reference column in Sheet First.",
    );
    for (const name of ["Character", "Notes", "Reference"]) {
      expect(gameLogRadio(name)).toHaveAttribute("aria-disabled", "true");
    }
    expect(gameLogRadio("Reference")).toBeChecked();
  });

  it("keeps Tab on the checked card as Sheet First turns it off and on", async () => {
    const user = userEvent.setup();
    render(<GamePageDialog layout="notesFirst" column="main" />, {
      wrapper: TestWrapper,
    });

    await user.click(screen.getByRole("radio", { name: /Sheet First/ }));
    await user.tab();
    expect(gameLogRadio("Reference")).toHaveFocus();

    await user.click(screen.getByRole("radio", { name: /Notes First/ }));
    await user.tab();
    expect(gameLogRadio("Notes")).toHaveFocus();
    expect(gameLogRadio("Notes")).toBeChecked();
    expect(gameLogRadio("Notes")).not.toHaveAttribute("aria-disabled");
  });
});
