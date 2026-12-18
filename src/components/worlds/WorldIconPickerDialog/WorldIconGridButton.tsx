import { IconOption } from "ui/game/IconOption";

import { IconColors } from "types/Icon.type";

import { GameIconGlyph } from "../categories/GameIconGlyph";
import {
  CategoryIconSet,
  categoryIconName,
  getCategoryIconPaths,
  isMaterialCategoryIconKey,
} from "../categories/categoryIcons";
import { MaterialCategoryIconGlyph } from "../categories/materialCategoryIcons";

export interface WorldIconGridButtonProps {
  iconKey: string;
  icons: CategoryIconSet;
  color: IconColors;
  selected: boolean;
  // Whether this icon is the grid's one Tab stop.
  tabStop: boolean;
  onSelect: (key: string) => void;
}

// One icon in the picker's grid, drawn in the chosen colour.
export function WorldIconGridButton(props: WorldIconGridButtonProps) {
  const { iconKey, icons, color, selected, tabStop, onSelect } = props;
  return (
    <IconOption
      label={categoryIconName(iconKey)}
      color={color}
      value={iconKey}
      selected={selected}
      tabIndex={tabStop ? 0 : -1}
      onClick={() => onSelect(iconKey)}
    >
      {isMaterialCategoryIconKey(iconKey) ? (
        <MaterialCategoryIconGlyph iconKey={iconKey} />
      ) : (
        <GameIconGlyph paths={getCategoryIconPaths(icons, iconKey) ?? []} />
      )}
    </IconOption>
  );
}
