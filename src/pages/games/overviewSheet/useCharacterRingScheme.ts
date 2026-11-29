import { useCallback } from "react";

import { uiSchemeNames } from "providers/ThemeProvider/uiSchemeNames";

import { SchemeName } from "ui/theme";

import { getDefaultColorScheme } from "stores/appState.store";
import { useAppThemeStore } from "stores/appTheme.store";
import { useGameStore } from "stores/game.store";

import { ColorScheme } from "repositories/shared.types";

/**
 * The scheme for a character portrait's ring on the overview: the
 * character's own, else the game's, else the viewer's app theme, else
 * Default.
 */
export function useCharacterRingScheme() {
  const gameScheme = useGameStore((store) => store.game?.colorScheme);
  const appTheme = useAppThemeStore((store) => store.appTheme);
  const fallback = gameScheme ?? appTheme ?? getDefaultColorScheme();
  return useCallback(
    (characterScheme: ColorScheme | null | undefined): SchemeName =>
      uiSchemeNames[characterScheme ?? fallback],
    [fallback],
  );
}
