import { useCallback } from "react";
import { useNavigate } from "react-router";

import { useGameId } from "pages/games/gamePageLayout/hooks/useGameId";
import { useHasGameOverview } from "pages/games/gamePageLayout/hooks/useHasGameOverview";
import { useSortedGameCharacters } from "pages/games/gamePageLayout/hooks/useSortedGameCharacters";
import { pathConfig } from "pages/pathConfig";

import { useGameCharactersStore } from "stores/gameCharacters.store";

import { useCharacterIdOptional } from "../../hooks/useCharacterId";

/**
 * Deletes the open character and leaves its page. Callers confirm first. A
 * game's only character is deleted through the game instead, where the
 * person can delete it (`deleteTakesGame`); otherwise the game stays. A solo
 * game has no overview to go back to, so it opens the next character.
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

  return useCallback(() => {
    if (!characterId) return;
    // A solo game goes straight to the next character, or Add Character:
    // through the game's own address, its redirect could still find the
    // deleted one.
    if (hasOverview) {
      navigate(pathConfig.game(gameId));
    } else if (nextCharacterId) {
      navigate(pathConfig.gameCharacter(gameId, nextCharacterId));
    } else {
      navigate(pathConfig.gameCharacterCreate(gameId));
    }
    deleteCharacter(characterId);
  }, [
    characterId,
    navigate,
    nextCharacterId,
    hasOverview,
    gameId,
    deleteCharacter,
  ]);
}
