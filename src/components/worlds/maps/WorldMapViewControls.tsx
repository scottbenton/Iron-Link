import { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { IconButton } from "ui/components/IconButton";
import {
  FrameCornersIcon,
  Icon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  MapTrifoldIcon,
} from "ui/icons";
import { Box, HStack } from "ui/primitives";

export interface WorldMapViewControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  // False once the view is as close or as far as it goes.
  canZoomIn: boolean;
  canZoomOut: boolean;
  minimap: ReactNode;
  minimapShown: boolean;
  minimapKept: boolean;
  onMinimapKeptChange: (kept: boolean) => void;
}

// Buttons over the map's bottom right corner that zoom, fit everything in
// view and keep the minimap open, so the view can be steered without a wheel,
// a pinch or the keyboard. The minimap above them pans by a press or a drag.
export function WorldMapViewControls(props: WorldMapViewControlsProps) {
  const {
    onZoomIn,
    onZoomOut,
    onFit,
    canZoomIn,
    canZoomOut,
    minimap,
    minimapShown,
    minimapKept,
    onMinimapKeptChange,
  } = props;
  const { t } = useTranslation();

  return (
    <Box
      position="absolute"
      right="2"
      bottom="2"
      display="flex"
      flexDirection="column"
      alignItems="flex-end"
      gap="2"
      pointerEvents="none"
    >
      <Box
        aria-hidden={!minimapShown}
        opacity={minimapShown ? 1 : 0}
        pointerEvents={minimapShown ? "auto" : "none"}
        transitionProperty="opacity"
        transitionTimingFunction="out"
        transitionDuration={minimapShown ? "fast" : "normal"}
      >
        {minimap}
      </Box>
      <HStack
        role="group"
        aria-label={t("worlds.maps.view-controls", "Map view")}
        gap="1"
        pointerEvents="auto"
      >
        <IconButton
          label={t("worlds.maps.zoom-out", "Zoom out")}
          variant="outline"
          disabled={!canZoomOut}
          focusableWhenDisabled
          onClick={onZoomOut}
          css={{ boxShadow: "popover" }}
        >
          <Icon icon={MagnifyingGlassMinusIcon} />
        </IconButton>
        <IconButton
          label={t("worlds.maps.zoom-in", "Zoom in")}
          variant="outline"
          disabled={!canZoomIn}
          focusableWhenDisabled
          onClick={onZoomIn}
          css={{ boxShadow: "popover" }}
        >
          <Icon icon={MagnifyingGlassPlusIcon} />
        </IconButton>
        <IconButton
          label={t("worlds.maps.fit", "Fit the map in view")}
          variant="outline"
          onClick={onFit}
          css={{ boxShadow: "popover" }}
        >
          <Icon icon={FrameCornersIcon} />
        </IconButton>
        <IconButton
          label={
            minimapKept
              ? t("worlds.maps.minimap-hide", "Hide the minimap")
              : t("worlds.maps.minimap-keep", "Keep the minimap open")
          }
          variant={minimapKept ? "primary" : "outline"}
          aria-pressed={minimapKept}
          onClick={() => onMinimapKeptChange(!minimapKept)}
          css={{ boxShadow: "popover" }}
        >
          <Icon icon={MapTrifoldIcon} />
        </IconButton>
      </HStack>
    </Box>
  );
}
