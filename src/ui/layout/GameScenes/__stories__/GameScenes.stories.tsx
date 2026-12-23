import type { Meta, StoryObj } from "@storybook/react-vite";

import { Text } from "ui/components/Text";
import { Box, Grid, Stack } from "ui/primitives";

import { GameSceneFrame } from "../GameSceneFrame";
import { IronswornScene } from "../IronswornScene";
import { MoreGamesScene } from "../MoreGamesScene";
import { StarforgedScene } from "../StarforgedScene";
import { SunderedIslesScene } from "../SunderedIslesScene";

const meta: Meta<typeof GameSceneFrame> = {
  title: "Layout/GameScenes",
  component: GameSceneFrame,
  argTypes: { children: { control: false } },
};

export default meta;
type Story = StoryObj<typeof GameSceneFrame>;

/**
 * One scene in its frame. The frame is two wide by one tall and tints the
 * scene with `scheme`; with none, the scene wears the page's scheme.
 */
export const Playground: Story = {
  args: { scheme: "hinterlands" },
  render: (args) => (
    <Box maxWidth="480px" borderRadius="lg" overflow="hidden">
      <GameSceneFrame {...args}>
        <IronswornScene />
      </GameSceneFrame>
    </Box>
  ),
};

/**
 * The four scenes, each in the scheme it was drawn for: one for each game
 * and one for everything else. They are art for a game's card, and no page
 * shows them.
 */
export const AllScenes: Story = {
  render: () => (
    <Grid columns={{ base: 2, md: 4 }} gap="4">
      <Stack gap="2">
        <Box borderRadius="lg" overflow="hidden">
          <GameSceneFrame scheme="hinterlands">
            <IronswornScene />
          </GameSceneFrame>
        </Box>
        <Text variant="bodySm" color="muted">
          Ironsworn
        </Text>
      </Stack>
      <Stack gap="2">
        <Box borderRadius="lg" overflow="hidden">
          <GameSceneFrame scheme="mystic">
            <StarforgedScene />
          </GameSceneFrame>
        </Box>
        <Text variant="bodySm" color="muted">
          Starforged
        </Text>
      </Stack>
      <Stack gap="2">
        <Box borderRadius="lg" overflow="hidden">
          <GameSceneFrame scheme="myriad">
            <SunderedIslesScene />
          </GameSceneFrame>
        </Box>
        <Text variant="bodySm" color="muted">
          Sundered Isles
        </Text>
      </Stack>
      <Stack gap="2">
        <Box borderRadius="lg" overflow="hidden">
          <GameSceneFrame>
            <MoreGamesScene />
          </GameSceneFrame>
        </Box>
        <Text variant="bodySm" color="muted">
          And More
        </Text>
      </Stack>
    </Grid>
  ),
};
