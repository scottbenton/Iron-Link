import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { Checkbox } from "ui/components/Checkbox";
import { DialogActions, DialogBody } from "ui/components/Dialog";
import { Slider } from "ui/components/Slider";
import { Swatch, SwatchGroup } from "ui/components/SwatchGroup";
import { Text } from "ui/components/Text";
import { DiceFiveIcon, Icon } from "ui/icons";
import { Box, Stack } from "ui/primitives";

import {
  SPACE_PALETTE_COUNT,
  SpaceBackground,
  randomSeed,
} from "lib/pixelArt/pixelArtSettings";
import { spacePalette } from "lib/pixelArt/pixelSpace";

import WorldMapSpaceCanvas from "./WorldMapSpaceCanvas";

const PREVIEW_VIEW = { width: 640, height: 180 };
const PREVIEW_CAMERA = { x: 0, y: 0, scale: 1 };

function swatchColor(palette: number): string {
  const stops = spacePalette(palette).map(
    (c) =>
      `rgb(${c
        .slice(0, 3)
        .map((x) => Math.round(x * 255))
        .join(" ")})`,
  );
  return `linear-gradient(135deg, ${stops.join(", ")})`;
}

export interface WorldMapSpaceDialogContentProps {
  initial: SpaceBackground;
  saving: boolean;
  onSave: (space: SpaceBackground) => void;
  onCancel: () => void;
}

// The space background's settings beside a live preview: colours, how many
// stars, whether they twinkle, and New look for another seed.
export default function WorldMapSpaceDialogContent(
  props: WorldMapSpaceDialogContentProps,
) {
  const { initial, saving, onSave, onCancel } = props;
  const { t } = useTranslation();
  const [space, setSpace] = useState(initial);

  return (
    <>
      <DialogBody>
        <Stack gap="4">
          <Box
            position="relative"
            height="180px"
            overflow="hidden"
            borderRadius="md"
            background="gray.900"
          >
            <WorldMapSpaceCanvas
              space={space}
              camera={PREVIEW_CAMERA}
              view={PREVIEW_VIEW}
            />
          </Box>
          <div>
            <Button
              variant="outline"
              size="sm"
              startIcon={<Icon icon={DiceFiveIcon} />}
              onClick={() => setSpace({ ...space, seed: randomSeed() })}
            >
              {t("worlds.maps.space.new-look", "New look")}
            </Button>
          </div>
          <Stack gap="2">
            <Text as="div" variant="label" color="muted">
              {t("worlds.maps.space.colours", "Colours")}
            </Text>
            <SwatchGroup<number>
              aria-label={t("worlds.maps.space.colours", "Colours")}
              value={space.palette}
              onValueChange={(palette) => setSpace({ ...space, palette })}
            >
              {Array.from({ length: SPACE_PALETTE_COUNT }, (_, palette) => (
                <Swatch<number>
                  key={palette}
                  value={palette}
                  label={t(
                    "worlds.maps.space.colour-scheme",
                    "Colour scheme {{number}}",
                    { number: palette + 1 },
                  )}
                  color={swatchColor(palette)}
                />
              ))}
            </SwatchGroup>
          </Stack>
          <Slider
            label={t("worlds.maps.space.stars", "Stars")}
            min={0}
            max={1}
            step={0.05}
            format={{ style: "percent" }}
            showValue
            value={space.stars}
            onValueChange={(stars) => setSpace({ ...space, stars })}
          />
          <Checkbox
            label={t("worlds.maps.space.animate", "Twinkle")}
            checked={space.animate}
            onCheckedChange={(animate) => setSpace({ ...space, animate })}
          />
        </Stack>
      </DialogBody>
      <DialogActions>
        <Button variant="ghost" onClick={onCancel}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          variant="primary"
          loading={saving}
          onClick={() => onSave(space)}
        >
          {t("common.save", "Save")}
        </Button>
      </DialogActions>
    </>
  );
}
