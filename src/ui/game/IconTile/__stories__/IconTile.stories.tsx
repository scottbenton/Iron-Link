import type { Meta, StoryObj } from "@storybook/react-vite";

import { FileDropZone } from "ui/components/FileDropZone";
import { IconColorSwatch } from "ui/game/IconColorSwatch";
import { IconOption } from "ui/game/IconOption";
import { IconTileButton } from "ui/game/IconTileButton";
import { CompassIcon } from "ui/icons";
import { Grid, HStack, Stack } from "ui/primitives";

import { IconTile } from "../IconTile";
import { iconColors } from "../iconColorStyles";
import { iconTileGlyphSizes } from "../iconTileSizes";

const meta = {
  title: "Game/IconTile",
  component: IconTile,
  parameters: { layout: "centered" },
  args: { color: "blue", size: "md", children: <CompassIcon size={32} /> },
} satisfies Meta<typeof IconTile>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Pick a colour and size in the controls. */
export const Playground: Story = {};

/** Every colour at every size, with its swatch. */
export const AllColors: Story = {
  render: () => (
    <Stack gap="3">
      {iconColors.map((color) => (
        <HStack key={color} gap="3">
          <IconColorSwatch color={color} />
          {(["xs", "sm", "md", "lg"] as const).map((size) => (
            <IconTile key={size} color={color} size={size}>
              <CompassIcon size={iconTileGlyphSizes[size]} />
            </IconTile>
          ))}
        </HStack>
      ))}
    </Stack>
  ),
};

/** The pieces of an icon picker: the tile that opens it, a grid of options and a drop zone. */
export const PickerPieces: Story = {
  render: () => (
    <Stack gap="4" width="320px">
      <HStack gap="3">
        <IconTileButton label="Choose icon" onClick={() => undefined} />
        <IconTileButton
          label="Choose icon"
          tooltip="Compass"
          onClick={() => undefined}
        >
          <IconTile color="blue" size="lg">
            <CompassIcon size={48} />
          </IconTile>
        </IconTileButton>
      </HStack>
      <Grid
        role="radiogroup"
        aria-label="Icon"
        gap="0"
        gridTemplateColumns="repeat(auto-fill, minmax(44px, 1fr))"
      >
        {iconColors.map((color, index) => (
          <IconOption
            key={color}
            label={`Compass ${color}`}
            color={color}
            value={color}
            selected={index === 2}
            tabIndex={index === 2 ? 0 : -1}
            onClick={() => undefined}
          >
            <CompassIcon />
          </IconOption>
        ))}
      </Grid>
      <FileDropZone onFile={() => undefined} css={{ minHeight: "120px" }}>
        Drop a file here
      </FileDropZone>
    </Stack>
  ),
};

/**
 * `size="md"` for a tile button in a tighter header, such as a world entry
 * that has no portrait, beside the default `lg`.
 */
export const TileButtonSizes: Story = {
  render: () => (
    <HStack gap="3">
      {(["md", "lg"] as const).map((size) => (
        <IconTileButton
          key={size}
          size={size}
          label={`Choose icon (${size})`}
          aria-haspopup="dialog"
          onClick={() => undefined}
        >
          <IconTile color="blue" size={size}>
            <CompassIcon size={iconTileGlyphSizes[size]} />
          </IconTile>
        </IconTileButton>
      ))}
    </HStack>
  ),
};
