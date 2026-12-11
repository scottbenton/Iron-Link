import { ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";

import { Popover, PopoverContent, PopoverTrigger } from "ui/components/Popover";
import { Text } from "ui/components/Text";
import { ToggleGroup, ToggleGroupItem } from "ui/components/ToggleGroup";
import {
  CaretDownIcon,
  EraserIcon,
  HandIcon,
  Icon,
  ImageIcon,
  PaintBrushIcon,
  PathIcon,
  PushPinIcon,
  StampIcon,
} from "ui/icons";
import { ActionToolbar } from "ui/layout/ActionToolbar";
import { Box, HStack, VStack } from "ui/primitives";

import { PaintSettings } from "lib/worldMap/paint";
import { getTerrainColor } from "lib/worldMap/terrain";

import { WorldMapTool, getTerrainLabel } from "./worldMapTools";

export interface WorldMapToolbarProps {
  tool: WorldMapTool;
  onToolChange: (tool: WorldMapTool) => void;
  settings: PaintSettings;
  // Painting needs a grid; pins need a category that nests entries.
  canPaint: boolean;
  canPin: boolean;
  // Moving the background needs one.
  canMoveBackground: boolean;
  // What the pin tool puts down, chosen in its popup. Gets a function that
  // closes the popup.
  pinMenu?: (close: () => void) => ReactNode;
  // The pin tool's icon: what it will put down.
  pinIcon?: ReactNode;
  // Extra controls at the end of the row, then the map options.
  actions?: ReactNode;
  options?: ReactNode;
  // Phone paint mode: the tools in a row along the bottom of the screen,
  // each with a caption.
  bar?: boolean;
}

interface ToolOption {
  value: WorldMapTool;
  label: string;
  shortLabel: string;
  icon: ReactNode;
  // The pin tool's button also opens its popup.
  menu?: boolean;
}

// The tools for editing a map in one row that never changes size: pan,
// brush, path, eraser, pins, icons and the background image. The pin tool's button
// opens a popup for which place it puts down; the brush and eraser keep
// their settings over the map (WorldMapPaintPicker).
export function WorldMapToolbar(props: WorldMapToolbarProps) {
  const {
    tool,
    onToolChange,
    settings,
    canPaint,
    canPin,
    canMoveBackground,
    pinMenu,
    pinIcon,
    actions,
    options,
    bar = false,
  } = props;
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const toolbarLabel = t("worlds.maps.tools.label", "Map tools");

  const tools: ToolOption[] = [
    {
      value: "pan",
      label: canPin
        ? t(
            "worlds.maps.tools.pan-and-move-all",
            "Move around, or drag a place or icon",
          )
        : t(
            "worlds.maps.tools.pan-and-move-icons",
            "Move around, or drag an icon",
          ),
      shortLabel: t("worlds.maps.tools.pan-short", "Pan"),
      icon: <Icon icon={HandIcon} size="md" />,
    },
    ...(canPaint
      ? [
          {
            value: "brush" as const,
            label: t("worlds.maps.tools.brush-with", "Paint {{terrain}}", {
              terrain: getTerrainLabel(t, settings.terrain),
            }),
            shortLabel: t("worlds.maps.tools.brush-short", "Brush"),
            icon: (
              <Box position="relative" display="flex">
                <Icon icon={PaintBrushIcon} size="md" />
                {/* The brush's terrain. */}
                <Box
                  position="absolute"
                  right="-4px"
                  bottom="-3px"
                  width="10px"
                  height="10px"
                  borderRadius="full"
                  borderWidth="1px"
                  borderStyle="solid"
                  borderColor="bg.surface"
                  style={{ background: getTerrainColor(settings.terrain) }}
                />
              </Box>
            ),
          },
          {
            value: "path" as const,
            label: t(
              "worlds.maps.tools.path-toggle",
              "Draw paths (start on a path to remove it)",
            ),
            shortLabel: t("worlds.maps.tools.path-short", "Path"),
            icon: <Icon icon={PathIcon} size="md" />,
          },
          {
            value: "eraser" as const,
            label: t("worlds.maps.tools.eraser", "Erase"),
            shortLabel: t("worlds.maps.tools.eraser-short", "Eraser"),
            icon: <Icon icon={EraserIcon} size="md" />,
          },
        ]
      : []),
    ...(canPin
      ? [
          {
            value: "pin" as const,
            label: t("worlds.maps.tools.pin", "Add places to the map"),
            shortLabel: t("worlds.maps.tools.pin-short", "Add"),
            icon: pinIcon ?? <Icon icon={PushPinIcon} size="md" />,
            menu: true,
          },
        ]
      : []),
    {
      value: "icon",
      label: t("worlds.maps.tools.icon", "Add icons to the map"),
      shortLabel: t("worlds.maps.tools.icon-short", "Icon"),
      icon: <Icon icon={StampIcon} size="md" />,
    },
    ...(canMoveBackground
      ? [
          {
            value: "background" as const,
            label: t("worlds.maps.tools.background", "Move background"),
            shortLabel: t("worlds.maps.tools.background-short", "Image"),
            icon: <Icon icon={ImageIcon} size="md" />,
          },
        ]
      : []),
  ];

  const caret = <Icon icon={CaretDownIcon} size="sm" />;

  // On the bar each tool shows a caption, which names it; in the row the
  // icon stands alone, named by its full label, which is also its tooltip.
  const renderItem = (option: ToolOption) =>
    bar ? (
      <ToggleGroupItem key={option.value} value={option.value} childrenHaveText>
        <VStack gap="0.5" paddingBlock="1">
          {option.icon}
          <Text
            variant="caption"
            css={{ display: "inline-flex", alignItems: "center" }}
          >
            {option.shortLabel}
            {option.menu && caret}
          </Text>
        </VStack>
      </ToggleGroupItem>
    ) : (
      <ToggleGroupItem
        key={option.value}
        value={option.value}
        label={option.label}
      >
        <HStack gap="0.5">
          {option.icon}
          {option.menu && caret}
        </HStack>
      </ToggleGroupItem>
    );

  const toolButtons = (
    <ToggleGroup<WorldMapTool>
      aria-label={t("worlds.maps.tools.choose", "Tool")}
      variant="ghost"
      fullWidth={bar}
      value={tool}
      onValueChange={(value) => value && onToolChange(value)}
    >
      {tools.map((option) =>
        option.menu ? (
          <Popover
            key={option.value}
            open={menuOpen}
            onOpenChange={setMenuOpen}
          >
            <PopoverTrigger render={renderItem(option)} />
            <PopoverContent
              aria-label={t("worlds.maps.pins.settings", "What to pin")}
              side={bar ? "top" : "bottom"}
              align="start"
            >
              {pinMenu?.(closeMenu)}
            </PopoverContent>
          </Popover>
        ) : (
          renderItem(option)
        ),
      )}
    </ToggleGroup>
  );

  if (bar)
    return (
      <Box
        role="toolbar"
        aria-label={toolbarLabel}
        borderTopWidth="1px"
        borderTopStyle="solid"
        borderTopColor="border.default"
        background="bg.surface"
        paddingInline="1"
        paddingBottom="env(safe-area-inset-bottom)"
      >
        {actions && (
          <HStack gap="2" paddingInline="1" paddingBlock="1">
            {actions}
          </HStack>
        )}
        {toolButtons}
      </Box>
    );

  return (
    <ActionToolbar label={toolbarLabel}>
      {toolButtons}
      <HStack gap="2" marginInlineStart="auto" paddingInlineStart="1">
        {actions}
        {options}
      </HStack>
    </ActionToolbar>
  );
}
