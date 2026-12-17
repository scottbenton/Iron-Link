import { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { IconButton } from "ui/components/IconButton";
import { Icon, MapTrifoldIcon } from "ui/icons";
import { Box } from "ui/primitives";

export interface WorldMapViewControlsProps {
  minimap: ReactNode;
  minimapShown: boolean;
  minimapKept: boolean;
  onMinimapKeptChange: (kept: boolean) => void;
}

// The minimap in the map's bottom right corner, with a button under it that
// keeps it open. The minimap pans by a press or a drag.
export function WorldMapViewControls(props: WorldMapViewControlsProps) {
  const { minimap, minimapShown, minimapKept, onMinimapKeptChange } = props;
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
      <Box pointerEvents="auto">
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
      </Box>
    </Box>
  );
}
