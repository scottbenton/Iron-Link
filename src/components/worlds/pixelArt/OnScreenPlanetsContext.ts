import { createContext } from "react";

import type { OnScreenPlanets } from "./onScreenPlanets";

// Set where generated planets should be drawn only while on screen, such as
// on a map; null elsewhere, where every planet is drawn.
export const OnScreenPlanetsContext = createContext<OnScreenPlanets | null>(
  null,
);
