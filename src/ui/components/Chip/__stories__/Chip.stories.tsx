import {
  AtIcon,
  CompassIcon,
  FireIcon,
  ShieldIcon,
  SkullIcon,
  SwordIcon,
} from "@phosphor-icons/react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { HStack, Stack } from "ui/primitives";

import { Chip } from "../Chip";

const meta = {
  title: "Components/Chip",
  component: Chip,
  parameters: { layout: "centered" },
  args: { children: "Ironsworn" },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <Stack gap="3">
      {(["outline", "soft", "strong"] as const).map((variant) => (
        <HStack key={variant} gap="2" flexWrap="wrap">
          <Chip variant={variant}>Neutral</Chip>
          <Chip variant={variant} tone="accent" icon={<CompassIcon />}>
            Starforged
          </Chip>
          <Chip variant={variant} tone="success">
            Fulfilled
          </Chip>
          <Chip variant={variant} tone="warning">
            Wounded
          </Chip>
          <Chip variant={variant} tone="danger" icon={<FireIcon />}>
            Battered
          </Chip>
          <Chip variant={variant} tone="info">
            Guide only
          </Chip>
          <Chip variant={variant} tone="cursed" icon={<SkullIcon />}>
            Cursed
          </Chip>
        </HStack>
      ))}
    </Stack>
  ),
};

/**
 * The extra small size is 20px, for labels that are not controls, such as
 * the one the settings gear wears while practice rolls are on.
 */
export const ExtraSmall: Story = {
  render: () => (
    <HStack gap="2" flexWrap="wrap">
      <Chip size="xs">Ironsworn</Chip>
      <Chip size="xs" variant="soft" tone="success">
        Fulfilled
      </Chip>
      <Chip size="xs" variant="strong" tone="accent">
        Practice Rolls On
      </Chip>
    </HStack>
  ),
};

/** Toggle chips filter a list; each is a button with aria-pressed. */
export const Filters: Story = {
  render: function Render() {
    const [chosen, setChosen] = useState<string[]>(["Combat"]);
    const toggle = (name: string) =>
      setChosen((current) =>
        current.includes(name)
          ? current.filter((item) => item !== name)
          : [...current, name],
      );
    return (
      <HStack gap="2" flexWrap="wrap">
        {[
          { name: "Combat", icon: <SwordIcon /> },
          { name: "Adventure", icon: <CompassIcon /> },
          { name: "Suffer", icon: <ShieldIcon /> },
        ].map(({ name, icon }) => (
          <Chip
            key={name}
            icon={icon}
            selected={chosen.includes(name)}
            onClick={() => toggle(name)}
          >
            {name}
          </Chip>
        ))}
      </HStack>
    );
  },
};

/** Removable chips name their remove button ("Remove Ironclad"). */
export const Removable: Story = {
  render: function Render() {
    const [assets, setAssets] = useState(["Ironclad", "Hawk", "Swordmaster"]);
    return (
      <HStack gap="2" flexWrap="wrap">
        {assets.map((asset) => (
          <Chip
            key={asset}
            tone="accent"
            variant="soft"
            onRemove={() =>
              setAssets((current) => current.filter((item) => item !== asset))
            }
          >
            {asset}
          </Chip>
        ))}
        <Chip size="sm" onRemove={() => {}}>
          Small
        </Chip>
      </HStack>
    );
  },
};

/**
 * A chip that leads somewhere, such as a mention, renders a link through
 * `render` (a router link in the app). A mention sits in running text, so
 * it is soft with a quiet icon and its name in the body colour.
 */
export const Links: Story = {
  render: () => (
    <HStack gap="2">
      <Chip
        size="sm"
        variant="soft"
        icon={<AtIcon />}
        quietIcon
        render={<a href="#mentions" />}
      >
        The Iron Wardens
      </Chip>
      <Chip size="sm" tone="danger" icon={<AtIcon />}>
        Unavailable entry
      </Chip>
    </HStack>
  ),
};
