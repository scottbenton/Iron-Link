import { GameType } from "repositories/game.repository";

import { useGamePermissions } from "./usePermissions";

/**
 * Whether the game has an Overview page. A solo game doesn't: every
 * character sheet already shows its shared assets and tracks, its settings
 * are in the settings menu and its characters are in the page tabs, so the
 * game opens on a character instead.
 */
export function useHasGameOverview() {
  const { gameType } = useGamePermissions();
  return gameType !== GameType.Solo;
}
