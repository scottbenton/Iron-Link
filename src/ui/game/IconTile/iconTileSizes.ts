export type IconTileSize = "xs" | "sm" | "md" | "lg";

/** The glyph size each IconTile size draws, in pixels. */
export const iconTileGlyphSizes: Record<IconTileSize, number> = {
  xs: 20,
  sm: 20,
  md: 32,
  lg: 48,
};
