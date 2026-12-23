import { useTranslation } from "react-i18next";

import { Slider } from "ui/components/Slider";
import { Text } from "ui/components/Text";

import { WorldMapFloatingPanel } from "./WorldMapFloatingPanel";

// Background sizes run from a sixteenth to sixteen times the image's own
// width, on a log scale so each step feels the same.
const SIZE_RANGE = 4;

export interface WorldMapBackgroundSizeProps {
  width: number;
  naturalWidth: number;
  onResize: (width: number, commit: boolean) => void;
}

// Over the map, top left, while the background tool is in hand: the image's
// size. Dragging the map moves it.
export function WorldMapBackgroundSize(props: WorldMapBackgroundSizeProps) {
  const { width, naturalWidth, onResize } = props;
  const { t } = useTranslation();
  const scale = Math.log2(width / naturalWidth);
  const percent = (value: number) => `${Math.round(2 ** value * 100)}%`;
  const label = t("worlds.maps.background.size", "Image size");
  return (
    <WorldMapFloatingPanel>
      <Text variant="bodySm" color="muted" aria-hidden css={{ flex: "none" }}>
        {label}
      </Text>
      <Slider
        label={label}
        hideLabel
        min={-SIZE_RANGE}
        max={SIZE_RANGE}
        step={0.05}
        value={scale}
        getAriaValueText={(_, value) => percent(value)}
        onValueChange={(value) => onResize(naturalWidth * 2 ** value, false)}
        onValueCommitted={(value) => onResize(naturalWidth * 2 ** value, true)}
        css={{ width: "160px", flex: "1 1 auto", minWidth: "96px" }}
      />
      <Text
        variant="bodySm"
        color="muted"
        aria-hidden
        css={{ flex: "none", width: "5ch", textAlign: "end" }}
      >
        {percent(scale)}
      </Text>
    </WorldMapFloatingPanel>
  );
}
