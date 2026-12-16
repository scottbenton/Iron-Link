import { useState } from "react";

import {
  GeneratedPlanet,
  MAX_SEED,
  defaultPlanet,
  randomSeed,
} from "lib/pixelArt/pixelArtSettings";

import { VARIANT_COUNT } from "./WorldIconGeneratePanel";

// The first seed of a set of variations, leaving room for the whole set.
function firstSeedOfSet(seed: number): number {
  return Math.min(seed, MAX_SEED - VARIANT_COUNT + 1);
}

// The planet being made on a Generate tab: the saved one, else a new one,
// and the set of variations shown beside it.
export function useGeneratedPlanetDraft(saved: GeneratedPlanet | null) {
  const [planet, setPlanet] = useState<GeneratedPlanet>(
    () => saved ?? defaultPlanet("terran-wet", firstSeedOfSet(randomSeed())),
  );
  const [firstSeed, setFirstSeed] = useState(() => firstSeedOfSet(planet.seed));

  const newSet = () => {
    const seed = firstSeedOfSet(randomSeed());
    setFirstSeed(seed);
    setPlanet((current) => ({ ...current, seed }));
  };

  return { planet, setPlanet, firstSeed, newSet };
}
