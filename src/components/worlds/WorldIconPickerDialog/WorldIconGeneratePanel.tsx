import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { Checkbox } from "ui/components/Checkbox";
import { Select } from "ui/components/Select";
import { Swatch, SwatchGroup } from "ui/components/SwatchGroup";
import { Text } from "ui/components/Text";
import { DiceFiveIcon } from "ui/icons";
import { Grid, Stack } from "ui/primitives";

import {
  CLOUD_TYPES,
  GeneratedPlanet,
  PALETTE_IDS,
  PLANET_TYPES,
  PaletteId,
  PlanetType,
  RING_TYPES,
  SINGLE_LOOK_TYPES,
  STILL_TYPES,
  defaultPlanet,
  isPaletteOf,
} from "lib/pixelArt/pixelArtSettings";
import { swatchColors } from "lib/pixelArt/pixelPalettes";

import { GeneratedPlanetIcon } from "../pixelArt/GeneratedPlanetIcon";
import {
  getPaletteLabels,
  getPlanetTypeLabel,
} from "../pixelArt/pixelArtLabels";
import { usePlanetsDrawn } from "../pixelArt/usePlanetsDrawn";
import { WorldIconVariantButton } from "./WorldIconVariantButton";
import { moveInRadioGrid } from "./radioGridKeyDown";

export const VARIANT_COUNT = 9;

export interface WorldIconGeneratePanelProps {
  planet: GeneratedPlanet;
  onPlanetChange: (planet: GeneratedPlanet) => void;
  // The seed of the first variation shown; the rest follow it.
  firstSeed: number;
  onNewSet: () => void;
}

// A generated pixel-art planet: a type, one of nine variations, its colours
// and a few switches, beside a live preview.
export function WorldIconGeneratePanel(props: WorldIconGeneratePanelProps) {
  const { planet, onPlanetChange, firstSeed, onNewSet } = props;
  const { t } = useTranslation();
  const paletteLabels: Record<string, string> =
    getPaletteLabels(t)[planet.type];
  const hasVariants = !SINGLE_LOOK_TYPES.has(planet.type);
  const variants = hasVariants
    ? Array.from({ length: VARIANT_COUNT }, (_, index) => ({
        ...planet,
        seed: firstSeed + index,
      }))
    : [];
  // A new set appears all at once, once every planet in it is drawn.
  const variantsDrawn = usePlanetsDrawn(variants);
  const tabStopSeed = variants.some(({ seed }) => seed === planet.seed)
    ? planet.seed
    : firstSeed;

  const setType = (type: PlanetType) => {
    const next = defaultPlanet(type, firstSeed);
    onPlanetChange({
      ...next,
      palette: isPaletteOf(type, planet.palette)
        ? planet.palette
        : next.palette,
      animate: planet.animate,
    });
  };

  return (
    <Stack gap="4" flexDirection={{ base: "column-reverse", sm: "row" }}>
      <Stack gap="4" flexGrow={1} minWidth={0}>
        <Select<PlanetType>
          size="sm"
          label={t("worlds.pixel-art.type", "Type")}
          options={PLANET_TYPES.map((type) => ({
            value: type,
            label: getPlanetTypeLabel(t, type),
          }))}
          value={planet.type}
          onValueChange={(type) => type && setType(type)}
        />
        {hasVariants && (
          <Stack gap="2">
            <Grid
              role="radiogroup"
              aria-label={t("worlds.pixel-art.variations", "Variations")}
              aria-busy={!variantsDrawn}
              onKeyDown={(event) => {
                const seed = moveInRadioGrid(event);
                const variant = variants.find((v) => String(v.seed) === seed);
                if (variant) onPlanetChange(variant);
              }}
              gap="1"
              gridTemplateColumns="repeat(auto-fill, minmax(56px, 1fr))"
            >
              {variants.map((variant, index) => (
                <WorldIconVariantButton
                  key={variant.seed}
                  planet={variant}
                  label={t(
                    "worlds.pixel-art.variation",
                    "Variation {{number}}",
                    { number: index + 1 },
                  )}
                  selected={planet.seed === variant.seed}
                  tabStop={tabStopSeed === variant.seed}
                  loading={!variantsDrawn}
                  onSelect={() => onPlanetChange(variant)}
                />
              ))}
            </Grid>
            <div>
              <Button
                variant="outline"
                size="sm"
                startIcon={<DiceFiveIcon />}
                onClick={onNewSet}
              >
                {t("worlds.pixel-art.new-set", "New set")}
              </Button>
            </div>
          </Stack>
        )}
        <Stack gap="2">
          <Text as="div" variant="label" color="muted">
            {t("worlds.pixel-art.colours", "Colours")}
          </Text>
          <SwatchGroup<PaletteId>
            aria-label={t("worlds.pixel-art.colours", "Colours")}
            value={planet.palette}
            onValueChange={(palette) => onPlanetChange({ ...planet, palette })}
          >
            {PALETTE_IDS[planet.type].map((palette: PaletteId) => (
              <Swatch<PaletteId>
                key={palette}
                value={palette}
                label={paletteLabels[palette]}
                color={`linear-gradient(135deg, ${swatchColors(planet.type, palette).join(", ")})`}
              />
            ))}
          </SwatchGroup>
        </Stack>
        <Stack direction="row" flexWrap="wrap" columnGap="4" rowGap="2">
          {CLOUD_TYPES.has(planet.type) && (
            <Checkbox
              label={t("worlds.pixel-art.clouds", "Clouds")}
              checked={planet.clouds}
              onCheckedChange={(clouds) =>
                onPlanetChange({ ...planet, clouds })
              }
            />
          )}
          {RING_TYPES.has(planet.type) && (
            <Checkbox
              label={t("worlds.pixel-art.ring", "Ring")}
              checked={planet.ring}
              onCheckedChange={(ring) => onPlanetChange({ ...planet, ring })}
            />
          )}
          {!STILL_TYPES.has(planet.type) && (
            <Checkbox
              label={t("worlds.pixel-art.animate", "Animate")}
              checked={planet.animate}
              onCheckedChange={(animate) =>
                onPlanetChange({ ...planet, animate })
              }
            />
          )}
        </Stack>
      </Stack>
      <Stack gap="2" alignItems="center" flexShrink={0}>
        <Text as="div" variant="label" color="muted">
          {t("worlds.categories.icon-preview", "Preview")}
        </Text>
        <GeneratedPlanetIcon planet={planet} size={96} fallback={null} />
      </Stack>
    </Stack>
  );
}
