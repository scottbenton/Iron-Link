import { useEffect, useState } from "react";

import { IconTile, IconTileSize, iconTileGlyphSizes } from "ui/game/IconTile";
import { ShapesIcon } from "ui/icons";

import { IconDefinition } from "types/Icon.type";

import { GameIconGlyph } from "./GameIconGlyph";
import { getCategoryIconColor } from "./categoryIconColors";
import {
  getCategoryIconPaths,
  getLoadedCategoryIcons,
  isMaterialCategoryIconKey,
  loadCategoryIcons,
} from "./categoryIcons";
import { MaterialCategoryIconGlyph } from "./materialCategoryIcons";

export type WorldCategoryIconSize = "small" | "medium" | "large" | "xlarge";

const tileSizes: Record<WorldCategoryIconSize, IconTileSize> = {
  small: "xs",
  medium: "sm",
  large: "md",
  xlarge: "lg",
};

// A category or entry icon in its colour. "small" is the bare glyph for
// inline use (folder cards, lists); larger sizes sit on a tinted tile.
export function WorldCategoryIcon(props: {
  icon: IconDefinition | null;
  size?: WorldCategoryIconSize;
}) {
  const { icon, size = "medium" } = props;
  const [icons, setIcons] = useState(getLoadedCategoryIcons);
  useEffect(() => {
    if (
      icons ||
      !icon?.key ||
      isMaterialCategoryIconKey(icon.key) ||
      getCategoryIconPaths(undefined, icon.key)
    )
      return;
    let active = true;
    loadCategoryIcons()
      .then((loaded) => {
        if (active) setIcons(loaded);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [icons, icon?.key]);
  if (!icon?.key) return null;
  const paths = getCategoryIconPaths(icons, icon.key);
  const tileSize = tileSizes[size];
  const glyph = iconTileGlyphSizes[tileSize];
  return (
    <IconTile size={tileSize} color={getCategoryIconColor(icon.color)}>
      {isMaterialCategoryIconKey(icon.key) ? (
        <MaterialCategoryIconGlyph iconKey={icon.key} size={glyph} />
      ) : paths ? (
        <GameIconGlyph paths={paths} size={glyph} />
      ) : (
        <ShapesIcon
          size={glyph}
          aria-hidden
          focusable={false}
          data-category-icon="fallback"
        />
      )}
    </IconTile>
  );
}
