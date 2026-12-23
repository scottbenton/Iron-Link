import { useTranslation } from "react-i18next";

import { RadioCard, RadioCardGroup } from "ui/components/RadioCard";

import { WorldMapGrid } from "lib/worldMap/grid";

import { WorldMapGridPreview } from "./WorldMapGridPreview";
import {
  WORLD_MAP_GRIDS,
  getGridDescription,
  getGridLabel,
} from "./worldMapGrids";

export interface WorldMapGridPickerProps {
  value: WorldMapGrid;
  onChange: (grid: WorldMapGrid) => void;
  disabled?: boolean;
}

// The grids a map can have, as cards with a drawing of each.
export function WorldMapGridPicker(props: WorldMapGridPickerProps) {
  const { value, onChange, disabled } = props;
  const { t } = useTranslation();
  return (
    <RadioCardGroup<WorldMapGrid>
      label={t("worlds.maps.grid", "Grid")}
      value={value}
      onValueChange={onChange}
      disabled={disabled}
      minCardWidth="200px"
      css={{ width: "100%" }}
    >
      {WORLD_MAP_GRIDS.map((grid) => (
        <RadioCard
          key={grid}
          value={grid}
          title={getGridLabel(t, grid)}
          description={getGridDescription(t, grid)}
        >
          <WorldMapGridPreview grid={grid} />
        </RadioCard>
      ))}
    </RadioCardGroup>
  );
}
