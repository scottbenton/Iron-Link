import { useTranslation } from "react-i18next";

import { useGameLogUnreadCount } from "pages/games/gamePageLayout/hooks/useGameLogUnreadCount";
import { useSheetFirstGameLogInTabs } from "pages/games/gamePageLayout/hooks/useSheetFirstGameLogInTabs";

/**
 * The Game Log's tab among the Sheet First sheet's (or the game overview's)
 * tabs, with its count of new entries. None while the log is in the
 * reference.
 */
export function useSheetFirstGameLogTab():
  | { id: "game-log"; title: string; unread?: number }
  | undefined {
  const { t } = useTranslation();
  const inTabs = useSheetFirstGameLogInTabs();
  const unread = useGameLogUnreadCount();
  if (!inTabs) return undefined;
  return {
    id: "game-log",
    title: t("character.reference-sidebar-game-log", "Game Log"),
    unread,
  };
}
