import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";

import { Stack } from "ui/primitives";

import { PracticeToggle } from "../PracticeToggle";

const meta = {
  title: "Game/PracticeToggle",
  component: PracticeToggle,
  args: { checked: false, onCheckedChange: fn() },
} satisfies Meta<typeof PracticeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [checked, setChecked] = useState(args.checked);
    return (
      <PracticeToggle
        {...args}
        checked={checked}
        onCheckedChange={setChecked}
      />
    );
  },
};

/**
 * Off, then on: the box is outlined and tinted only while on, and its
 * border and padding are always there, so nothing moves when it is ticked.
 */
export const OffAndOn: Story = {
  render: () => (
    <Stack gap="3" alignItems="flex-start">
      <PracticeToggle checked={false} onCheckedChange={fn()} />
      <PracticeToggle checked onCheckedChange={fn()} />
    </Stack>
  ),
};
