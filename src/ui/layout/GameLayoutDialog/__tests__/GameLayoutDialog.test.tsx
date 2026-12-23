import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { TestWrapper } from "tests/TestWrapper";

import { GameLayoutDialog } from "../GameLayoutDialog";
import {
  GameLayoutChoice,
  GameLogColumn,
  SheetFirstGameLogColumn,
} from "../gameLayoutTypes";

const columnNames = { start: "Character", main: "Notes", end: "Reference" };
const sheetFirstColumnNames = { reference: "Reference", tabs: "Center Tabs" };

// The dialog as a game page opens it, where each choice applies at once.
function GamePageDialog(props: {
  layout: GameLayoutChoice;
  column: GameLogColumn;
  sheetFirstColumn?: SheetFirstGameLogColumn;
}) {
  const [layout, setLayout] = useState(props.layout);
  const [column, setColumn] = useState(props.column);
  const [sheetFirstColumn, setSheetFirstColumn] = useState(
    props.sheetFirstColumn ?? "reference",
  );
  return (
    <GameLayoutDialog
      open
      onClose={() => {}}
      value={layout}
      onValueChange={setLayout}
      gameLog={{
        column,
        columnNames,
        onColumnChange: setColumn,
        sheetFirstColumn,
        sheetFirstColumnNames,
        onSheetFirstColumnChange: setSheetFirstColumn,
      }}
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
        gameLog={{
          column: "end",
          columnNames,
          onColumnChange,
          sheetFirstColumn: "reference",
          sheetFirstColumnNames,
          onSheetFirstColumnChange: () => {},
        }}
      />,
      { wrapper: TestWrapper },
    );
    await userEvent.click(gameLogRadio("Notes"));
    expect(onColumnChange).toHaveBeenCalledWith("main");
  });

  it("offers the Reference and the center tabs in Sheet First", async () => {
    render(
      <GamePageDialog
        layout="sheetFirst"
        column="main"
        sheetFirstColumn="tabs"
      />,
      { wrapper: TestWrapper },
    );
    expect(
      screen.getByRole("radiogroup", { name: "Game Log" }),
    ).toHaveAccessibleDescription("Where the Game Log is in Sheet First.");
    expect(gameLogRadio("Center Tabs")).toBeChecked();

    await userEvent.click(gameLogRadio("Reference"));
    expect(gameLogRadio("Reference")).toBeChecked();
    expect(screen.queryByRole("radio", { name: "Notes" })).toBeNull();
  });

  it("keeps Tab on the checked card as the layout changes", async () => {
    const user = userEvent.setup();
    render(
      <GamePageDialog
        layout="notesFirst"
        column="main"
        sheetFirstColumn="tabs"
      />,
      { wrapper: TestWrapper },
    );

    await user.click(screen.getByRole("radio", { name: /Sheet First/ }));
    await user.tab();
    expect(gameLogRadio("Center Tabs")).toHaveFocus();

    await user.click(screen.getByRole("radio", { name: /Notes First/ }));
    await user.tab();
    expect(gameLogRadio("Notes")).toHaveFocus();
    expect(gameLogRadio("Notes")).toBeChecked();
  });
});
