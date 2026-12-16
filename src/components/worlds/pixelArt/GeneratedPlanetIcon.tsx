import { ReactNode, Suspense, lazy } from "react";

import type { GeneratedPlanet } from "lib/pixelArt/pixelArtSettings";

import { PlanetFrame } from "./PlanetFrame";

const PixelPlanetCanvas = lazy(() => import("./PixelPlanetCanvas"));

export interface GeneratedPlanetIconProps {
  planet: GeneratedPlanet;
  size: number;
  // Draws a sector's patch of space as a disc, as on a map; elsewhere it
  // fills its square.
  round?: boolean;
  // Shown where the planet cannot be drawn, such as a browser without
  // WebGL2.
  fallback: ReactNode;
}

// A generated pixel-art planet. The renderer and its shaders load on first
// use; until then its empty dark square holds the space. Decorative: the entry's
// name always sits beside it.
export function GeneratedPlanetIcon(props: GeneratedPlanetIconProps) {
  const { planet, size, round, fallback } = props;
  return (
    <Suspense fallback={<PlanetFrame size={size} />}>
      <PixelPlanetCanvas
        planet={planet}
        size={size}
        round={round}
        fallback={fallback}
      />
    </Suspense>
  );
}
