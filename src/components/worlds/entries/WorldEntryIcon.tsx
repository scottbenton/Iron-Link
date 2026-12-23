import { IconTile, iconTileGlyphSizes } from "ui/game/IconTile";
import { FileTextIcon } from "ui/icons";

import { parseGeneratedPlanet } from "lib/pixelArt/pixelArtSettings";

import {
  IWorldEntry,
  WorldEntriesService,
} from "services/worldEntries.service";

import {
  WorldCategoryIcon,
  type WorldCategoryIconSize,
} from "../categories/WorldCategoryIcon";
import { GeneratedPlanetIcon } from "../pixelArt/GeneratedPlanetIcon";
import { WorldEntryImage } from "./WorldEntryImage";
import { useWorldEntryInheritedIcon } from "./useWorldEntryInheritedIcon";

const TILE_SIZE = {
  small: "xs",
  medium: "sm",
  large: "md",
  xlarge: "lg",
} as const satisfies Record<WorldCategoryIconSize, string>;

// A portrait or a generated planet, shown like an image.
const PORTRAIT_SIZE: Record<WorldCategoryIconSize, number> = {
  small: 24,
  medium: 30,
  large: 48,
  xlarge: 72,
};

// An entry's portrait if it has one, else its generated planet or its icon,
// else what it inherits: a Starforged look from its fields, one for its
// Location Type, or its category's icon. A generated planet that cannot be
// drawn shows the icon it would otherwise inherit. Decorative: the entry's name
// always sits beside it. Round draws a generated sector as a disc, as on a
// map.
export function WorldEntryIcon({
  entry,
  size = "small",
  round,
  spill = false,
}: {
  entry: Pick<
    IWorldEntry,
    "id" | "worldId" | "categoryId" | "icon" | "imageFilename" | "imageCrop"
  >;
  size?: WorldCategoryIconSize;
  round?: boolean;
  /** A generated planet's ring or flares may reach past the icon, as on a map. */
  spill?: boolean;
}) {
  const inheritedIcon = useWorldEntryInheritedIcon(entry);
  if (entry.imageFilename) {
    return (
      <WorldEntryImage
        url={WorldEntriesService.getWorldEntryImageUrl(
          entry.worldId,
          entry.id,
          entry.imageFilename,
        )}
        crop={entry.imageCrop}
        size={PORTRAIT_SIZE[size]}
      />
    );
  }
  const icon = entry.icon?.key ? entry.icon : inheritedIcon;
  const iconNode = icon?.key ? (
    <WorldCategoryIcon icon={icon} size={size} />
  ) : (
    <IconTile size={TILE_SIZE[size]}>
      <FileTextIcon
        size={iconTileGlyphSizes[TILE_SIZE[size]]}
        aria-hidden
        focusable={false}
      />
    </IconTile>
  );
  // A generated planet of the entry's own, else a Starforged look from its
  // fields; an icon the person picked shows instead of either.
  const planet = entry.icon?.key
    ? null
    : (parseGeneratedPlanet(entry.icon?.generated) ??
      parseGeneratedPlanet(inheritedIcon?.generated));
  return planet ? (
    <GeneratedPlanetIcon
      planet={planet}
      size={PORTRAIT_SIZE[size]}
      round={round}
      fallback={iconNode}
      spill={spill}
    />
  ) : (
    iconNode
  );
}
