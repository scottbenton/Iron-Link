import { useLayoutEffect } from "react";

import { applyUITheme } from "ui/theme";

import { useEffectiveColorScheme } from "stores/appTheme.store";
import { useResolvedColorMode } from "stores/colorMode.store";

import { uiSchemeNames } from "./uiSchemeNames";

/**
 * Puts the app's theme where the UI library reads it: the device's resolved
 * light or dark mode and the chosen colour scheme become `data-theme`,
 * `data-panda-theme` and `color-scheme` on <html>. Runs as a layout effect
 * so a change never paints with the old colours.
 */
export function useUIThemeBridge(element?: HTMLElement) {
  const mode = useResolvedColorMode();
  const scheme = useEffectiveColorScheme();

  useLayoutEffect(() => {
    applyUITheme(
      { mode, scheme: uiSchemeNames[scheme] },
      element ?? document.documentElement,
    );
  }, [mode, scheme, element]);
}
