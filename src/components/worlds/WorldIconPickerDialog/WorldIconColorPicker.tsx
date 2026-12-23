import { useTranslation } from "react-i18next";

import { ToggleGroup, ToggleGroupItem } from "ui/components/ToggleGroup";
import { IconColorSwatch } from "ui/game/IconColorSwatch";

import { IconColors } from "types/Icon.type";

import { getColorLabel } from "./iconPickerLabels";

export interface WorldIconColorPickerProps {
  value: IconColors;
  onChange: (color: IconColors) => void;
}

// A swatch per icon colour, each named by its colour.
export function WorldIconColorPicker(props: WorldIconColorPickerProps) {
  const { value, onChange } = props;
  const { t } = useTranslation();
  return (
    <ToggleGroup<IconColors>
      size="sm"
      tone="neutral"
      fullWidth
      aria-label={t("worlds.categories.icon-color", "Icon color")}
      value={value}
      onValueChange={(next) => next && onChange(next)}
    >
      {Object.values(IconColors).map((option) => (
        <ToggleGroupItem
          key={option}
          value={option}
          label={getColorLabel(t, option)}
        >
          <IconColorSwatch color={option} />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
