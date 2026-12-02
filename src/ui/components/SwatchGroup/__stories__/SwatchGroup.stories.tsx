import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { Swatch, SwatchGroup, SwatchGroupProps } from "..";

const terrains = [
  { value: "grass", label: "Grass", color: "#576e3b" },
  { value: "treeCover", label: "Forest", color: "#3d532d" },
  { value: "water", label: "Water", color: "#415c6b" },
  { value: "sand", label: "Sand", color: "#caa967" },
  { value: "dirt", label: "Dirt", color: "#533f28" },
  { value: "rock", label: "Rock", color: "#5b5b53" },
  { value: "snow", label: "Snow", color: "#b4bfbf" },
  { value: "mesa", label: "Mesa", color: "#a25339" },
];

const meta = {
  title: "Components/SwatchGroup",
  args: { children: null },
} satisfies Meta<SwatchGroupProps<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [terrain, setTerrain] = useState("grass");
    return (
      <SwatchGroup
        {...args}
        aria-label="Terrain"
        value={terrain}
        onValueChange={(value: string) => setTerrain(value)}
      >
        {terrains.map((item) => (
          <Swatch key={item.value} {...item} />
        ))}
      </SwatchGroup>
    );
  },
};

export const Wrapping: Story = {
  render: (args) => (
    <div style={{ width: 140 }}>
      <SwatchGroup {...args} aria-label="Terrain" defaultValue="water">
        {terrains.map((item) => (
          <Swatch key={item.value} {...item} />
        ))}
      </SwatchGroup>
    </div>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <SwatchGroup {...args} aria-label="Terrain" defaultValue="sand" disabled>
      {terrains.map((item) => (
        <Swatch key={item.value} {...item} />
      ))}
    </SwatchGroup>
  ),
};
