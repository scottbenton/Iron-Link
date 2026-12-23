import { useGamePageTier } from "./useGamePageTier";
import { useIsOnCharacterCreatePage } from "./useIsOnCharacterCreatePage";
import { useIsSheetFirst } from "./useIsSheetFirst";

/**
 * The game page builds its columns from the block layout: it is laid out
 * Notes First, the window is at least 600px wide, and it isn't the page for
 * adding a character. Phones and Sheet First keep pages of their own.
 */
export function useIsBlockLayoutPage() {
  const tier = useGamePageTier();
  const sheetFirst = useIsSheetFirst();
  const isOnCreatePage = useIsOnCharacterCreatePage();
  return tier !== "phone" && !sheetFirst && !isOnCreatePage;
}
