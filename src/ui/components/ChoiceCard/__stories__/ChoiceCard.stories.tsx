import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { Grid } from "ui/primitives";

import { ChoiceCard } from "..";
import { Radio, RadioGroup } from "../../RadioGroup";

const meta = {
  title: "Components/ChoiceCard",
  component: ChoiceCard,
  args: { title: "", pressed: false },
} satisfies Meta<typeof ChoiceCard>;

export default meta;
type Story = StoryObj<typeof meta>;

const options = [
  {
    id: "sun",
    title: "1-33",
    description: "The sun plague extinguished a multitude of stars.",
    rows: ["A rogue star", "An ancient weapon", "Something from beyond"],
  },
  {
    id: "war",
    title: "34-67",
    description: "Interdimensional entities invaded our reality.",
    rows: [],
  },
  {
    id: "folly",
    title: "68-100",
    description: "We were the architects of our own doom.",
    rows: ["Greed", "Hubris", "War"],
  },
];

/**
 * Looks exactly like a RadioCardGroup, but each card's footer holds a radio
 * group of its own, which a radio can't contain.
 */
export const WithRadioGroupsInFooters: Story = {
  render: function Render() {
    const [chosen, setChosen] = useState("sun");
    const [row, setRow] = useState("");
    return (
      <Grid
        gap="3"
        gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 240px), 1fr))"
      >
        {options.map((option) => (
          <ChoiceCard
            key={option.id}
            title={option.title}
            description={option.description}
            pressed={chosen === option.id}
            onClick={() => {
              setChosen(option.id);
              setRow("");
            }}
            footer={
              option.rows.length > 0 && (
                <RadioGroup
                  aria-label="Cause"
                  size="sm"
                  value={chosen === option.id ? row : ""}
                  onValueChange={(value) => {
                    setChosen(option.id);
                    setRow(value as string);
                  }}
                >
                  {option.rows.map((text) => (
                    <Radio key={text} value={text} label={text} />
                  ))}
                </RadioGroup>
              )
            }
          />
        ))}
      </Grid>
    );
  },
};
