import { useCallback } from "react";
import { useNavigate } from "react-router";

import { useGameId } from "pages/games/gamePageLayout/hooks/useGameId";
import { useHasGameOverview } from "pages/games/gamePageLayout/hooks/useHasGameOverview";
import { useSortedGameCharacters } from "pages/games/gamePageLayout/hooks/useSortedGameCharacters";
import { pathConfig } from "pages/pathConfig";

import { useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";

import { useCharacterIdOptional } from "../../hooks/useCharacterId";

/**
 * Deletes the open character and leaves its page. A game's last character
 * takes the game with it. Callers confirm first. A solo game has no overview
 * to go back to, so it opens the next character.
 */
export function useDeleteCharacter() {
  const navigate = useNavigate();
  const gameId = useGameId();
  const characterId = useCharacterIdOptional();
  const hasOverview = useHasGameOverview();
  const nextCharacterId = useSortedGameCharacters().find(
    (character) => character.id !== characterId,
  )?.id;
  const deleteCharacter = useGameCharactersStore(
    (state) => state.deleteCharacter,
  );
  const deleteGame = useGameStore((state) => state.deleteGame);

  return useCallback(() => {
    if (!characterId) return;
    // A solo game goes straight to the next character: through the game's
    // own address, its redirect could still find the deleted one.
    if (!nextCharacterId) {
      navigate(pathConfig.gameSelect);
    } else if (hasOverview) {
      navigate(pathConfig.game(gameId));
    } else {
      navigate(pathConfig.gameCharacter(gameId, nextCharacterId));
    }
    deleteCharacter(characterId);
    if (!nextCharacterId) {
      deleteGame(gameId).catch(() => {});
    }
  }, [
    characterId,
    navigate,
    nextCharacterId,
    hasOverview,
    gameId,
    deleteCharacter,
    deleteGame,
  ]);
}
