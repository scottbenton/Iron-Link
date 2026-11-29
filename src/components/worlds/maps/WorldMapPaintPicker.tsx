import { useTranslation } from "react-i18next";

import { Divider } from "ui/components/Divider";
import { Swatch, SwatchGroup } from "ui/components/SwatchGroup";
import { ToggleGroup, ToggleGroupItem } from "ui/components/ToggleGroup";
import { Box } from "ui/primitives";

import {
  BRUSH_SIZES,
  BrushSize,
  EraserTarget,
  PaintSettings,
} from "lib/worldMap/paint";
import { WORLD_MAP_TERRAINS } from "lib/worldMap/terrain";

import { WorldMapFloatingPanel } from "./WorldMapFloatingPanel";
import { getTerrainLabel } from "./worldMapTools";

export interface WorldMapPaintPickerProps {
  settings: PaintSettings;
  onSettingsChange: (settings: PaintSettings) => void;
}

// Over the map, top left, while the brush or eraser is in hand: the brush's
// terrain and size, or what the eraser takes and its size, each one tap
// away.
export function WorldMapPaintPicker(props: WorldMapPaintPickerProps) {
  const { settings, onSettingsChange } = props;
  const { t } = useTranslation();
  const sizeLabels: Record<BrushSize, string> = {
    0: t("worlds.maps.brush.small", "Small"),
    1: t("worlds.maps.brush.medium", "Medium"),
    2: t("worlds.maps.brush.large", "Large"),
  };

  return (
    <WorldMapFloatingPanel
      role="group"
      aria-label={
        settings.tool === "eraser"
          ? t("worlds.maps.eraser.settings", "Eraser settings")
          : t("worlds.maps.brush.settings", "Brush settings")
      }
    >
      {settings.tool === "eraser" ? (
        <ToggleGroup<EraserTarget>
          aria-label={t("worlds.maps.eraser.label", "Erase")}
          size="sm"
          value={settings.eraser}
          onValueChange={(value) =>
            value && onSettingsChange({ ...settings, eraser: value })
          }
        >
          <ToggleGroupItem value="all">
            {t("worlds.maps.eraser.all", "Everything")}
          </ToggleGroupItem>
          <ToggleGroupItem value="path">
            {t("worlds.maps.eraser.path", "Paths only")}
          </ToggleGroupItem>
          <ToggleGroupItem value="terrain">
            {t("worlds.maps.eraser.terrain", "Terrain only")}
          </ToggleGroupItem>
        </ToggleGroup>
      ) : (
        <SwatchGroup
          aria-label={t("worlds.maps.terrain.label", "Terrain")}
          value={settings.terrain}
          onValueChange={(terrain) =>
            onSettingsChange({ ...settings, terrain })
          }
        >
          {WORLD_MAP_TERRAINS.map((terrain) => (
            <Swatch
              key={terrain.key}
              value={terrain.key}
              label={getTerrainLabel(t, terrain.key)}
              color={terrain.color}
            />
          ))}
        </SwatchGroup>
      )}
      <Divider orientation="vertical" />
      {/* Sizes are dots that grow, named for screen readers and tooltips. */}
      <ToggleGroup
        aria-label={t("worlds.maps.brush.size", "Brush size")}
        size="sm"
        value={String(settings.size)}
        onValueChange={(value) =>
          value !== null &&
          onSettingsChange({ ...settings, size: Number(value) as BrushSize })
        }
      >
        {BRUSH_SIZES.map((size) => (
          <ToggleGroupItem
            key={size}
            value={String(size)}
            label={sizeLabels[size]}
          >
            <Box
              aria-hidden="true"
              borderRadius="full"
              background="currentColor"
              style={{ width: 6 + size * 5, height: 6 + size * 5 }}
            />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </WorldMapFloatingPanel>
  );
}
