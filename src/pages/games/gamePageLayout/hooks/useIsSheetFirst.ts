import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { useGamePageTier } from "./useGamePageTier";

/**
 * The game page is laid out Sheet First: the reader chose it, and the window
 * is at least 600px wide. Phones keep their own page whichever was chosen.
 */
export function useIsSheetFirst() {
  const tier = useGamePageTier();
  const arrangement = useGamePageLayoutStore((state) => state.arrangement);
  return tier !== "phone" && arrangement === "sheetFirst";
}
