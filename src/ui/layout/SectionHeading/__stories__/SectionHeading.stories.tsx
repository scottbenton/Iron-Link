import { PencilSimpleIcon, PlusIcon } from "@phosphor-icons/react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "../../../components/Button";
import { IconButton } from "../../../components/IconButton";
import { SectionHeading } from "../SectionHeading";

const meta: Meta<typeof SectionHeading> = {
  title: "Layout/SectionHeading",
  component: SectionHeading,
  args: { title: "Characters", as: "h2" },
  argTypes: {
    as: { control: "inline-radio", options: ["h2", "h3"] },
    variant: { control: "inline-radio", options: ["band", "plain"] },
  },
};

export default meta;
type Story = StoryObj<typeof SectionHeading>;

export const Playground: Story = {};

export const WithDescriptionAndAction: Story = {
  args: {
    description: "Everyone playing in The Iron Expanse.",
    actions: (
      <Button size="sm">
        <PlusIcon />
        Add Character
      </Button>
    ),
  },
};

/** The small title alone, as the character sheet's sections use it. */
export const Plain: Story = {
  args: { title: "Meters", as: "h3", variant: "plain" },
};

/** A plain title with an action at the end of its line. */
export const PlainWithAction: Story = {
  args: {
    title: "Impacts",
    as: "h3",
    variant: "plain",
    actions: (
      <IconButton label="Edit Impacts" size="sm">
        <PencilSimpleIcon />
      </IconButton>
    ),
  },
};
