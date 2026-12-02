import { useCallback } from "react";
import { useNavigate } from "react-router";

import { pathConfig } from "pages/pathConfig";

import { useGameStore } from "stores/game.store";
import { useUsersGames } from "stores/users.games.store";

import { useGameIdOptional } from "../../gamePageLayout/hooks/useGameId";

/**
 * Deletes the open game, its characters with it, and goes back to the
 * games list. Callers confirm first.
 */
export function useDeleteGame() {
  const gameId = useGameIdOptional();
  const deleteGame = useGameStore((store) => store.deleteGame);
  const removeFromGamesList = useUsersGames((store) => store.removeGame);
  const navigate = useNavigate();

  return useCallback(() => {
    if (!gameId) return;
    deleteGame(gameId)
      .then(() => {
        removeFromGamesList(gameId);
        navigate(pathConfig.gameSelect);
      })
      .catch(() => {});
  }, [gameId, deleteGame, removeFromGamesList, navigate]);
}
