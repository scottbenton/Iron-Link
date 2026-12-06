import { IconTile, iconTileGlyphSizes } from "ui/game/IconTile";
import { FileTextIcon } from "ui/icons";

import {
  IWorldEntry,
  WorldEntriesService,
} from "services/worldEntries.service";

import {
  WorldCategoryIcon,
  type WorldCategoryIconSize,
} from "../categories/WorldCategoryIcon";
import { WorldEntryImage } from "./WorldEntryImage";
import { useWorldEntryInheritedIcon } from "./useWorldEntryInheritedIcon";

const TILE_SIZE = {
  small: "xs",
  medium: "sm",
  large: "md",
  xlarge: "lg",
} as const satisfies Record<WorldCategoryIconSize, string>;

const PORTRAIT_SIZE: Record<WorldCategoryIconSize, number> = {
  small: 24,
  medium: 30,
  large: 48,
  xlarge: 72,
};

// An entry's portrait if it has one, else its icon, else one for its
// Location Type, else its category's icon. Decorative: the entry's name
// always sits beside it.
export function WorldEntryIcon({
  entry,
  size = "small",
}: {
  entry: Pick<
    IWorldEntry,
    "id" | "worldId" | "categoryId" | "icon" | "imageFilename" | "imageCrop"
  >;
  size?: WorldCategoryIconSize;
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
  return icon?.key ? (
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
}
