import { SettingsMenuColorMode } from "ui/layout";

import {
  useColorModeStore,
  useResolvedColorMode,
} from "stores/colorMode.store";

/** The app's light or dark mode on this device, and a way to choose one. */
export function useAppColorMode() {
  const colorMode: SettingsMenuColorMode = useResolvedColorMode();
  const setChoice = useColorModeStore((state) => state.setChoice);

  return {
    colorMode,
    setColorMode: (mode: SettingsMenuColorMode) => setChoice(mode),
  };
}
