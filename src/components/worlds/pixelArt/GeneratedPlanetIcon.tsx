import { ReactNode, Suspense, lazy } from "react";

import type { IconTileSize } from "ui/game/IconTile";

import type { GeneratedPlanet } from "lib/pixelArt/pixelArtSettings";

import { PlanetFrame } from "./PlanetFrame";

const PixelPlanetCanvas = lazy(() => import("./PixelPlanetCanvas"));

export interface GeneratedPlanetIconProps {
  planet: GeneratedPlanet;
  size: number;
  // The icon tile the planet sits on, as an icon would; without one the
  // planet stands alone.
  tile?: IconTileSize;
  // Shown where the planet cannot be drawn, such as a browser without
  // WebGL2.
  fallback: ReactNode;
}

// A generated pixel-art planet. The renderer and its shaders load on first
// use; until then an empty square holds the space. Decorative: the entry's
// name always sits beside it.
export function GeneratedPlanetIcon(props: GeneratedPlanetIconProps) {
  const { planet, size, tile, fallback } = props;
  return (
    <Suspense fallback={<PlanetFrame size={size} tile={tile} />}>
      <PixelPlanetCanvas
        planet={planet}
        size={size}
        tile={tile}
        fallback={fallback}
      />
    </Suspense>
  );
}
