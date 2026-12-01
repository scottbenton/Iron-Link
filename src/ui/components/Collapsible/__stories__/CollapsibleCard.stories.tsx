import type { Meta, StoryObj } from "@storybook/react-vite";

import { SecretCard } from "ui/game/SecretCard";
import { NoteIcon } from "ui/icons";
import { Stack } from "ui/primitives";

import { CollapsibleCard } from "..";
import { TextArea } from "../../TextArea";
import { TextField } from "../../TextField";

const meta = {
  title: "Components/CollapsibleCard",
  component: CollapsibleCard,
  args: {
    label: "Details",
    headingAs: "h2",
    children: (
      <Stack gap="3">
        <TextField
          size="sm"
          variant="quiet"
          label="Region"
          defaultValue="Hinterlands"
        />
        <TextArea
          size="sm"
          variant="quiet"
          label="Feature"
          minRows={1}
          defaultValue="A ruined watchtower above the ford"
        />
      </Stack>
    ),
  },
  decorators: [
    (Story) => (
      <Stack maxWidth="360px">
        <Story />
      </Stack>
    ),
  ],
} satisfies Meta<typeof CollapsibleCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Press the header to close and open it. */
export const Playground: Story = {};

export const Closed: Story = { args: { defaultOpen: false } };

export const WithIcon: Story = { args: { icon: <NoteIcon /> } };

/**
 * A world entry's side panel: shared Details, then the Guide only fields in
 * a collapsible SecretCard.
 */
export const BesideSecretCard: Story = {
  render: (args) => (
    <Stack gap="4">
      <CollapsibleCard {...args} />
      <SecretCard
        label="Guide only"
        collapsible
        headingAs="h2"
        note="Players can't see these fields."
      >
        <TextField
          size="sm"
          variant="quiet"
          label="Secret"
          defaultValue="The ford's ferryman serves the raiders"
        />
      </SecretCard>
    </Stack>
  ),
};
