import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { Button } from "../../../components/Button";
import { ToolbarButton } from "../../../components/Toolbar";
import { TextBIcon, TextItalicIcon } from "../../../icons";
import { Box, Flex } from "../../../primitives";
import { EditingToolbar } from "../../EditingToolbar";
import { EditingSheet } from "../EditingSheet";

const meta: Meta<typeof EditingSheet> = {
  title: "Layout/EditingSheet",
  component: EditingSheet,
  parameters: { viewport: { defaultViewport: "mobile1" } },
};

export default meta;
type Story = StoryObj<typeof EditingSheet>;

const paragraphs = Array.from(
  { length: 12 },
  (_, index) =>
    `Paragraph ${index + 1}. The sheet's content scrolls on its own while the page behind it stays still.`,
);

/**
 * Edit lifts the text over the whole visible window, with its toolbar stuck
 * to the top; Done puts it back in its place on the page.
 */
export const Playground: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <Flex direction="column" gap="4" padding="4">
        <Box>Above the notes, on the page.</Box>
        <EditingSheet open={open}>
          <EditingToolbar
            aria-label="Formatting"
            hidden={!open}
            end={
              <Button
                variant="primary"
                size="sm"
                onClick={() => setOpen(false)}
              >
                Done
              </Button>
            }
          >
            <ToolbarButton label="Bold" icon={<TextBIcon />} />
            <ToolbarButton label="Italic" icon={<TextItalicIcon />} />
          </EditingToolbar>
          {!open && (
            <Button size="sm" onClick={() => setOpen(true)}>
              Edit
            </Button>
          )}
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </EditingSheet>
        <Box>Below the notes, on the page.</Box>
      </Flex>
    );
  },
};
