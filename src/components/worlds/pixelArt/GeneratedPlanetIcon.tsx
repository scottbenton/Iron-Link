import { ReactNode, Suspense, lazy } from "react";

import { Box } from "ui/primitives";

import type { GeneratedPlanet } from "lib/pixelArt/pixelArtSettings";

const PixelPlanetCanvas = lazy(() => import("./PixelPlanetCanvas"));

export interface GeneratedPlanetIconProps {
  planet: GeneratedPlanet;
  size: number;
  // Shown where the planet cannot be drawn, such as a browser without
  // WebGL2.
  fallback: ReactNode;
}

// A generated pixel-art planet. The renderer and its shaders load on first
// use; until then an empty square holds the space. Decorative: the entry's
// name always sits beside it.
export function GeneratedPlanetIcon(props: GeneratedPlanetIconProps) {
  const { planet, size, fallback } = props;
  return (
    <Suspense
      fallback={<Box flexShrink={0} style={{ width: size, height: size }} />}
    >
      <PixelPlanetCanvas planet={planet} size={size} fallback={fallback} />
    </Suspense>
  );
}
