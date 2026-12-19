import { useAppState } from "stores/appState.store";

import { GameType } from "repositories/game.repository";

import { useGamePermissions } from "./usePermissions";

/**
 * The count for the Game Log's tab: entries others added while no log was
 * open. A solo game has no one else to write in it, so none there.
 */
export function useGameLogUnreadCount(): number | undefined {
  const count = useAppState((state) => state.gameLogNotificationCount);
  const { gameType } = useGamePermissions();
  return count > 0 && gameType !== GameType.Solo ? count : undefined;
}
