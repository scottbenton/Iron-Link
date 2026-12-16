import { RequiredIconDefinition } from "types/Icon.type";

import { parseGeneratedPlanet } from "lib/pixelArt/pixelArtSettings";

import { WorldCategoryIcon } from "../categories/WorldCategoryIcon";
import { GeneratedPlanetIcon } from "../pixelArt/GeneratedPlanetIcon";

export interface WorldMapIconGlyphProps {
  icon: RequiredIconDefinition;
  // The planet's width in pixels; a glyph fills the space it is given.
  size: number;
}

// A map icon's look: its generated planet, a sector as a disc, else its
// glyph in its colour.
export function WorldMapIconGlyph(props: WorldMapIconGlyphProps) {
  const { icon, size } = props;
  const glyph = <WorldCategoryIcon icon={icon} size="small" />;
  const planet = parseGeneratedPlanet(icon.generated);
  if (!planet) return glyph;
  return (
    <GeneratedPlanetIcon planet={planet} size={size} round fallback={glyph} />
  );
}
