import { useCallback } from "react";

import { getDefaultColorScheme } from "stores/appState.store";
import { useAppThemeStore } from "stores/appTheme.store";

import { ColorScheme } from "repositories/shared.types";

/**
 * The colour for a character portrait's ring: the character's own, else the
 * game's, else the viewer's app theme, else the default.
 */
export function useCharacterRingColor(
  gameScheme: ColorScheme | null | undefined,
) {
  const appTheme = useAppThemeStore((store) => store.appTheme);
  const fallback = gameScheme ?? appTheme ?? getDefaultColorScheme();
  return useCallback(
    (characterScheme: ColorScheme | null | undefined): ColorScheme =>
      characterScheme ?? fallback,
    [fallback],
  );
}
