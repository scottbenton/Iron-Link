import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "../../../components/Button";
import { ToolbarButton, ToolbarSeparator } from "../../../components/Toolbar";
import {
  CheckIcon,
  ImageSquareIcon,
  ListBulletsIcon,
  ListNumbersIcon,
  LockIcon,
  QuotesIcon,
  TextBIcon,
  TextItalicIcon,
  TextStrikethroughIcon,
} from "../../../icons";
import { EditingToolbar } from "../EditingToolbar";

const meta: Meta<typeof EditingToolbar> = {
  title: "Layout/EditingToolbar",
  component: EditingToolbar,
  args: { "aria-label": "Formatting" },
  parameters: { viewport: { defaultViewport: "mobile1" } },
};

export default meta;
type Story = StoryObj<typeof EditingToolbar>;

/**
 * Above the text it edits, scrolling away with it while the text is only
 * being read. Narrow the canvas to see the row scroll with a fade.
 */
export const Playground: Story = {
  render: (args) => (
    <EditingToolbar {...args}>
      <ToolbarButton label="Bold" icon={<TextBIcon />} pressed />
      <ToolbarButton label="Italic" icon={<TextItalicIcon />} />
      <ToolbarButton label="Strikethrough" icon={<TextStrikethroughIcon />} />
      <ToolbarSeparator />
      <ToolbarButton label="Bulleted List" icon={<ListBulletsIcon />} />
      <ToolbarButton label="Numbered List" icon={<ListNumbersIcon />} />
      <ToolbarButton label="Quote" icon={<QuotesIcon />} />
      <ToolbarSeparator />
      <ToolbarButton label="Upload Image" icon={<ImageSquareIcon />} />
      <ToolbarButton label="Insert secret" icon={<LockIcon />} />
    </EditingToolbar>
  ),
};

/**
 * While editing it is pinned to the top of the box that scrolls it, with a
 * rule under it. `end` stays in reach after the scrolling row, like the
 * phone editor's Done, which ends editing and puts the keyboard away.
 * Scroll the box to see it stay put.
 */
export const Pinned: Story = {
  render: (args) => (
    <div style={{ height: 320, overflowY: "auto" }}>
      <EditingToolbar
        {...args}
        pinned
        end={
          <Button variant="primary" size="sm" startIcon={<CheckIcon />}>
            Done
          </Button>
        }
      >
        <ToolbarButton label="Bold" icon={<TextBIcon />} />
        <ToolbarButton label="Italic" icon={<TextItalicIcon />} />
        <ToolbarSeparator />
        <ToolbarButton label="Bulleted List" icon={<ListBulletsIcon />} />
        <ToolbarButton label="Upload Image" icon={<ImageSquareIcon />} />
      </EditingToolbar>
      {Array.from({ length: 30 }, (_, index) => (
        <p key={index}>Line {index + 1} of the note.</p>
      ))}
    </div>
  ),
};
