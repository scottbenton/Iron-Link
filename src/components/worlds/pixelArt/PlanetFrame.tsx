import { ReactNode } from "react";

import { IconTile, type IconTileSize } from "ui/game/IconTile";
import { Box } from "ui/primitives";

export interface PlanetFrameProps {
  size: number;
  tile?: IconTileSize;
  children?: ReactNode;
}

// The square a generated planet is drawn in, on an icon tile when given one.
// The square is at most as wide as the space it is given, so a planet always
// fits its box; the planet inside scales with the square.
export function PlanetFrame(props: PlanetFrameProps) {
  const { size, tile, children } = props;
  const square = (
    <Box
      data-generated-planet=""
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      maxWidth="100%"
      aspectRatio="1"
      style={{ width: size }}
    >
      {children}
    </Box>
  );
  return tile ? <IconTile size={tile}>{square}</IconTile> : square;
}
