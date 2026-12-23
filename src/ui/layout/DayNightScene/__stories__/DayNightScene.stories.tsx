import type { Meta, StoryObj } from "@storybook/react-vite";

import { Box } from "ui/primitives";

import { DayNightScene } from "../DayNightScene";

const meta: Meta<typeof DayNightScene> = {
  title: "Layout/DayNightScene",
  component: DayNightScene,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof DayNightScene>;

/**
 * The scene fills the nearest positioned ancestor. Switch the toolbar's
 * mode to watch the sun rise or set.
 */
export const Playground: Story = {
  render: () => (
    <Box position="relative" height="640px" overflow="hidden">
      <DayNightScene />
    </Box>
  ),
};

/** Cropped from the bottom centre, so a phone keeps the pennant and sun. */
export const Narrow: Story = {
  render: () => (
    <Box position="relative" width="375px" height="640px" overflow="hidden">
      <DayNightScene />
    </Box>
  ),
};
