import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

/**
 * Sheet First keeps the Game Log in the sheet's (or the game overview's)
 * tabs rather than the reference. Anything stored but "tabs" is the
 * reference, the default.
 */
export function useSheetFirstGameLogInTabs(): boolean {
  return useGamePageLayoutStore((state) => state.sheetFirstGameLog === "tabs");
}
