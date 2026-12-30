import { FileText } from "@phosphor-icons/react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { HStack } from "ui/primitives";

import { FeedbackButton } from "../FeedbackButton";

const meta: Meta<typeof FeedbackButton> = {
  title: "Components/FeedbackButton",
  component: FeedbackButton,
  args: {
    label: "Send to Note",
    doneLabel: "Sent to Note",
    icon: <FileText />,
    onAction: () => true,
  },
};

export default meta;
type Story = StoryObj<typeof FeedbackButton>;

/** Press it: the icon turns to a check and the label fades to "Sent to Note". */
export const Playground: Story = {};

export const IconOnly: Story = {
  args: { iconOnly: true },
};

/** The button is as wide as the longer label, whichever shows. */
export const LongerDoneLabel: Story = {
  args: { label: "Send", doneLabel: "Sent to Session Notes" },
};

/** An action that fails leaves the button as it is. */
export const ActionFails: Story = {
  args: { onAction: () => false },
};

export const Variants: Story = {
  render: (args) => (
    <HStack gap="3">
      <FeedbackButton {...args} size="sm" variant="ghost" />
      <FeedbackButton {...args} />
      <FeedbackButton {...args} variant="primary" />
    </HStack>
  ),
};
