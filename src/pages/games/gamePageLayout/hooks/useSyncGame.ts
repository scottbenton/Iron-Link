import { useEffect, useLayoutEffect } from "react";

import { useAppState } from "stores/appState.store";
import { useListenToGameAssets } from "stores/assets.store";
import { useListenToGame } from "stores/game.store";
import { useListenToGameCharacters } from "stores/gameCharacters.store";
import { useListenToGameLogs } from "stores/gameLog.store";
import { useListenToGameNotes } from "stores/notes.store";
import { useListenToTracks } from "stores/tracks.store";

import { useGameIdOptional } from "./useGameId";

export function useSyncGame() {
  const gameId = useGameIdOptional();

  const resetGameLogNotificationCount = useAppState(
    (state) => state.resetGameLogNotificationCount,
  );

  useEffect(() => {
    resetGameLogNotificationCount();
  }, [resetGameLogNotificationCount]);

  // Practice is off whenever a game opens and once its page closes, so a
  // forgotten setting never keeps real rolls out of the Game Log. A layout
  // effect runs before the browser paints, and React renders again before
  // it does, so a page opening on another game is never shown or clicked
  // with the last game's practice on.
  const setPracticeRolls = useAppState((state) => state.setPracticeRolls);
  useLayoutEffect(() => {
    setPracticeRolls(false);
    return () => setPracticeRolls(false);
  }, [gameId, setPracticeRolls]);

  useListenToGame(gameId);
  useListenToGameCharacters(gameId);
  useListenToGameAssets(gameId);
  useListenToTracks(gameId);
  useListenToGameLogs(gameId);
  useListenToGameNotes(gameId);
}
