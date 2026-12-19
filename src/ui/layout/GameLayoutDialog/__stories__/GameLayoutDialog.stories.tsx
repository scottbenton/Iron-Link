import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { Button } from "../../../components/Button";
import { GameLayoutDialog } from "../GameLayoutDialog";
import {
  GameLayoutChoice,
  GameLogColumn,
  SheetFirstGameLogColumn,
} from "../gameLayoutTypes";

const meta = {
  title: "Layout/GameLayoutDialog",
  component: GameLayoutDialog,
  args: {
    open: true,
    onClose: () => {},
    value: "notesFirst",
    onValueChange: () => {},
  },
} satisfies Meta<typeof GameLayoutDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opened from Game Layout in App Settings; a choice applies at once. */
export const Default: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    const [layout, setLayout] = useState<GameLayoutChoice>("notesFirst");
    return (
      <>
        <Button onClick={() => setOpen(true)}>Game Layout</Button>
        <GameLayoutDialog
          open={open}
          onClose={() => setOpen(false)}
          value={layout}
          onValueChange={setLayout}
        />
      </>
    );
  },
};

/**
 * From a game page, which adds where the Game Log is: one of three columns
 * in Notes First, the reference or the center tabs in Sheet First.
 */
export const GameLogColumnChoice: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    const [layout, setLayout] = useState<GameLayoutChoice>("notesFirst");
    const [column, setColumn] = useState<GameLogColumn>("end");
    const [sheetFirstColumn, setSheetFirstColumn] =
      useState<SheetFirstGameLogColumn>("reference");
    return (
      <>
        <Button onClick={() => setOpen(true)}>Game Layout</Button>
        <GameLayoutDialog
          open={open}
          onClose={() => setOpen(false)}
          value={layout}
          onValueChange={setLayout}
          gameLog={{
            column,
            columnNames: {
              start: "Character",
              main: "Notes",
              end: "Reference",
            },
            onColumnChange: setColumn,
            sheetFirstColumn,
            sheetFirstColumnNames: {
              reference: "Reference",
              tabs: "Center Tabs",
            },
            onSheetFirstColumnChange: setSheetFirstColumn,
          }}
        />
      </>
    );
  },
};

/** Offered unasked the first time a game opens, with a line saying why. */
export const FirstOpen: Story = {
  args: {
    intro:
      "Choose how games open on this device. You can change it later from Game Layout in App Settings.",
  },
  render: function Render(args) {
    const [open, setOpen] = useState(true);
    const [layout, setLayout] = useState<GameLayoutChoice>("notesFirst");
    return (
      <>
        <Button onClick={() => setOpen(true)}>Game Layout</Button>
        <GameLayoutDialog
          open={open}
          onClose={() => setOpen(false)}
          value={layout}
          onValueChange={setLayout}
          intro={args.intro}
        />
      </>
    );
  },
};
