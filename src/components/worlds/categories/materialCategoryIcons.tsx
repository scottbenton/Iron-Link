import { MapTrifoldIcon, type PhosphorIcon, UsersThreeIcon } from "ui/icons";

import {
  GROUPS_CATEGORY_ICON_KEY,
  MAP_CATEGORY_ICON_KEY,
} from "./categoryIcons";

// The curated icons listed ahead of the Game Icons. Their stored keys keep
// the "mui:" namespace they were saved under.
const MATERIAL_CATEGORY_ICON_COMPONENTS: Record<string, PhosphorIcon> = {
  [GROUPS_CATEGORY_ICON_KEY]: UsersThreeIcon,
  [MAP_CATEGORY_ICON_KEY]: MapTrifoldIcon,
};

export interface MaterialCategoryIconGlyphProps {
  iconKey: string;
  /** Width and height in pixels; 1em follows the text around it. */
  size?: number | string;
}

// A curated icon at the size its parent gives it, in the current colour.
export function MaterialCategoryIconGlyph(
  props: MaterialCategoryIconGlyphProps,
) {
  const { iconKey, size = "1em" } = props;
  const Icon = MATERIAL_CATEGORY_ICON_COMPONENTS[iconKey];
  return Icon ? (
    <Icon
      size={size}
      aria-hidden
      focusable={false}
      data-category-icon={iconKey}
    />
  ) : null;
}
