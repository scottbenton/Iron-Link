import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { Text } from "ui/components/Text";
import { ArrowsOutCardinalIcon, Icon } from "ui/icons";
import { Box } from "ui/primitives";

import { IWorldMapIcon } from "services/worldMaps.service";

import { WorldMapFloatingPanel } from "./WorldMapFloatingPanel";
import { getWorldMapIconName } from "./worldMapSpots";

export interface WorldMapIconMoveStatusProps {
  icon: IWorldMapIcon;
  onCancel: () => void;
}

// Over the map, top left, while an icon waits for its new spot: which icon
// the next spot picked moves, and a way to leave it where it is.
export function WorldMapIconMoveStatus(props: WorldMapIconMoveStatusProps) {
  const { icon, onCancel } = props;
  const { t } = useTranslation();

  return (
    <WorldMapFloatingPanel role="status">
      <Box display="flex" flex="none" color="fg.muted">
        <Icon icon={ArrowsOutCardinalIcon} size="md" />
      </Box>
      <Box minWidth="0">
        <Text variant="bodySm" weight="medium" truncate>
          {t("worlds.maps.icons.moving", "Moving {{name}}", {
            name: getWorldMapIconName(icon),
          })}
        </Text>
        <Text variant="caption" color="muted" as="p" truncate>
          {t("worlds.maps.icons.moving-hint", "Pick a new spot for it")}
        </Text>
      </Box>
      <Button
        size="sm"
        variant="ghost"
        onClick={onCancel}
        css={{ flex: "none", marginInlineEnd: "-2" }}
      >
        {t("common.cancel", "Cancel")}
      </Button>
    </WorldMapFloatingPanel>
  );
}
