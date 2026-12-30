import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { HStack, Stack } from "ui/primitives";

import {
  classicRules,
  starforgedRules,
} from "../../../docs/fixtures/datasworn";
import { toTitleCase } from "../../shared";
import { InitiativeChip, InitiativeOption } from "../InitiativeChip";

const outOfCombat = { value: "", label: "Out of Combat", resting: true };

/** A ruleset's position states, best first, and out of combat. */
const statesOf = (rules: typeof starforgedRules): InitiativeOption[] => [
  ...[...rules.rules.position.order].reverse().map((key: string) => ({
    value: key,
    label: toTitleCase(rules.rules.position.states[key].label),
  })),
  outOfCombat,
];
const starforged = statesOf(starforgedRules);
const ironsworn = statesOf(classicRules);

const meta = {
  title: "Game/InitiativeChip",
  component: InitiativeChip,
  args: {
    status: "proactive",
    options: starforged,
    changeLabel: "Position",
  },
  argTypes: {
    status: {
      control: "inline-radio",
      options: starforged.map((option) => option.value),
    },
  },
} satisfies Meta<typeof InitiativeChip<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [status, setStatus] = useState(args.status);
    return (
      <InitiativeChip {...args} status={status} onStatusChange={setStatus} />
    );
  },
};

/**
 * No icons and no good or bad colours: statuses in a fight share the accent
 * look and differ by their words; Out of Combat is muted.
 */
export const Wording: Story = {
  render: () => (
    <Stack gap="3">
      {[starforged, ironsworn].map((options, index) => (
        <HStack key={index} gap="2" flexWrap="wrap">
          {options.map((option) => (
            <InitiativeChip
              key={option.value}
              status={option.value}
              options={options}
              changeLabel="Position"
            />
          ))}
        </HStack>
      ))}
    </Stack>
  ),
};

/**
 * The menu version: the chip opens a menu of the statuses. Being a button,
 * it stands on a ledge and sinks onto it when pressed, like a Button; the
 * plain chips above are flat.
 */
export const Changeable: Story = {
  render: function Render() {
    const [position, setPosition] = useState("reactive");
    const [initiative, setInitiative] = useState("");
    return (
      <HStack gap="2" flexWrap="wrap">
        <InitiativeChip
          status={position}
          options={starforged}
          changeLabel="Position"
          onStatusChange={setPosition}
        />
        <InitiativeChip
          status={initiative}
          options={ironsworn}
          changeLabel="Initiative"
          onStatusChange={setInitiative}
        />
      </HStack>
    );
  },
};

/**
 * The chip takes any values and labels; it only needs to know which one is
 * the resting state. "Boarding Action" is a made-up state, there to show the
 * menu taking more than three.
 */
export const MoreStates: Story = {
  render: function Render() {
    const [status, setStatus] = useState("boarding");
    return (
      <InitiativeChip
        status={status}
        options={[
          { value: "boarding", label: "Boarding Action" },
          ...starforged,
        ]}
        changeLabel="Position"
        onStatusChange={setStatus}
      />
    );
  },
};
