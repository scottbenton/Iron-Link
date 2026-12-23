import { useEffect, useState } from "react";

import type { GeneratedPlanet } from "lib/pixelArt/pixelArtSettings";

import { PLANET_ART_PIXELS } from "./planetArtPixels";

// True once every planet is drawn (or found unable to be drawn), so a set of
// them can appear together rather than one by one. The renderer loads on
// first use.
export function usePlanetsDrawn(planets: GeneratedPlanet[]): boolean {
  const key = JSON.stringify(planets);
  const [drawnKey, setDrawnKey] = useState<string>();
  useEffect(() => {
    let live = true;
    import("lib/pixelArt/pixelSprites")
      .then(({ loadPlanetSprite }) =>
        Promise.all(
          planets.map((planet) => loadPlanetSprite(planet, PLANET_ART_PIXELS)),
        ),
      )
      .catch(() => undefined)
      .then(() => {
        if (live) setDrawnKey(key);
      });
    return () => {
      live = false;
    };
    // The key alone decides the planets.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return drawnKey === key;
}
