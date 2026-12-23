import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { OracleRollButton } from "ui/game/OracleTextField";
import { Stack } from "ui/primitives";

import { TitleField } from "../TitleField";

const settlementNames = ["Bleakhold", "Ravenhold", "Kell's Rest", "Ironfell"];

const meta = {
  title: "Components/TitleField",
  component: TitleField,
  args: {
    "aria-label": "Name",
    defaultValue: "The Hinterlands",
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["h1", "h2", "h3"] },
  },
  decorators: [
    (Story) => (
      <Stack maxWidth="560px">
        <Story />
      </Stack>
    ),
  ],
} satisfies Meta<typeof TitleField>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A page's heading that can be renamed where it stands, such as a world
 * entry's name. It reads as the heading until hovered or focused.
 */
export const Playground: Story = {};

/** Clear the name to see the error under it. */
export const Required: Story = {
  render: function Render(args) {
    const [value, setValue] = useState("Kingsmark");
    return (
      <TitleField
        {...args}
        defaultValue={undefined}
        value={value}
        onValueChange={setValue}
        error={value.trim() ? undefined : "An entry needs a name."}
      />
    );
  },
};

/** An oracle die at the end rolls a new name, as on a settlement entry. */
export const WithRollButton: Story = {
  render: function Render(args) {
    const [value, setValue] = useState("Bleakhold");
    return (
      <TitleField
        {...args}
        defaultValue={undefined}
        value={value}
        onValueChange={setValue}
        endAdornment={
          <OracleRollButton
            label="Roll Settlement Name"
            onRoll={() =>
              setValue(
                settlementNames[
                  Math.floor(Math.random() * settlementNames.length)
                ],
              )
            }
          />
        }
      />
    );
  },
};

/** `variant` sets the look and `as` the element, for a deeper heading. */
export const Sizes: Story = {
  render: () => (
    <Stack gap="4">
      <TitleField aria-label="Entry name" defaultValue="The Hinterlands" />
      <TitleField
        aria-label="Place name"
        as="h2"
        variant="h2"
        defaultValue="Kingsmark Keep"
      />
      <TitleField
        aria-label="Section name"
        as="h3"
        variant="h3"
        defaultValue="Ford of Ashes"
      />
    </Stack>
  ),
};

export const LongName: Story = {
  args: {
    defaultValue:
      "The drowned watchtower at the mouth of the Ragged Coast, where the sea took the old keep",
  },
};
