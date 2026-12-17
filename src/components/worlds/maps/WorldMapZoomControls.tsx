import { Fragment } from "react";
import { useTranslation } from "react-i18next";

import { IconButton } from "ui/components/IconButton";
import {
  FrameCornersIcon,
  Icon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
} from "ui/icons";
import { Box } from "ui/primitives";
import { ledgeLayers } from "ui/styles/ledge";

export interface WorldMapZoomControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  // False once the view is as close or as far as it goes.
  canZoomIn: boolean;
  canZoomOut: boolean;
}

// Zoom in, Zoom out and Fit, stacked in one raised group in the map's top
// right corner, so the view can be steered without a wheel, a pinch or the
// keyboard.
export function WorldMapZoomControls(props: WorldMapZoomControlsProps) {
  const { onZoomIn, onZoomOut, onFit, canZoomIn, canZoomOut } = props;
  const { t } = useTranslation();

  const buttons = [
    {
      key: "in",
      label: t("worlds.maps.zoom-in", "Zoom in"),
      icon: MagnifyingGlassPlusIcon,
      disabled: !canZoomIn,
      onClick: onZoomIn,
    },
    {
      key: "out",
      label: t("worlds.maps.zoom-out", "Zoom out"),
      icon: MagnifyingGlassMinusIcon,
      disabled: !canZoomOut,
      onClick: onZoomOut,
    },
    {
      key: "fit",
      label: t("worlds.maps.fit", "Fit the map in view"),
      icon: FrameCornersIcon,
      disabled: false,
      onClick: onFit,
    },
  ];

  return (
    <Box
      role="group"
      aria-label={t("worlds.maps.view-controls", "Map view")}
      position="relative"
      display="flex"
      flexDirection="column"
      flex="none"
      borderWidth="1px"
      borderStyle="solid"
      borderRadius="md"
      boxShadow="popover"
      css={{
        ...ledgeLayers(),
        "--ledge-face": "{colors.bg.surface}",
        "--ledge-border": "{colors.border.control}",
        "--ledge-edge": "{colors.border.control}",
        // The buttons fill the group, so only its outer corners are round.
        "& > button": { borderRadius: 0 },
        "& > button:first-of-type": {
          borderTopRadius: "calc(token(radii.md) - 1px)",
        },
        "& > button:last-of-type": {
          borderBottomRadius: "calc(token(radii.md) - 1px)",
        },
      }}
    >
      {buttons.map((button, index) => (
        <Fragment key={button.key}>
          {index > 0 && (
            <Box
              aria-hidden="true"
              height="1px"
              marginInline="1.5"
              background="border.subtle"
            />
          )}
          <IconButton
            label={button.label}
            tooltipSide="left"
            disabled={button.disabled}
            focusableWhenDisabled
            onClick={button.onClick}
          >
            <Icon icon={button.icon} />
          </IconButton>
        </Fragment>
      ))}
    </Box>
  );
}
