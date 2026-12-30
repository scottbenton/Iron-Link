import { usePracticeRolls } from "stores/appState.store";

import { useGameIdOptional } from "../gamePageLayout/hooks/useGameId";

/**
 * Whether a roll made now is practice, so never saved: practice is on and
 * the roll is in a game. Off a game, such as on the Reference page, a roll
 * is never practice.
 */
export function useIsPracticeRoll() {
  const practice = usePracticeRolls();
  const gameId = useGameIdOptional();
  return practice && !!gameId;
}
