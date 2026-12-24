import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { getRollAnnouncement } from "hooks/useRollSummary";

import { useAddRollSnackbar, useSetAnnouncement } from "stores/appState.store";
import { useUID } from "stores/auth.store";
import { useGameLogStore } from "stores/gameLog.store";

import { createId } from "lib/id.lib";
import { getProgressRollResult, getProgressScore } from "lib/progressTrack.lib";

import { RollType } from "repositories/shared.types";
import { TrackTypes } from "repositories/tracks.repository";

import { ITrackProgressRoll, LogType } from "services/gameLog.service";

import { useCanEditCharacter } from "../characterSheet/hooks/useCanEditCharacter";
import { useCharacterIdOptional } from "../characterSheet/hooks/useCharacterId";
import { useGameId } from "../gamePageLayout/hooks/useGameId";
import { useIsPracticeRoll } from "./useIsPracticeRoll";
import { getRoll } from "./useRollStatAndAddToLog";

export function useRollCompleteProgressTrack() {
  const { t } = useTranslation();
  // TODO - remove ?? "" and handle the case where there is no UID
  const uid = useUID() ?? "";

  const gameId = useGameId();

  const characterId = useCharacterIdOptional();
  const canEditCharacter = useCanEditCharacter();

  const addRoll = useGameLogStore((store) => store.createLog);
  const addRollToScreen = useAddRollSnackbar();
  const announce = useSetAnnouncement();
  const practice = useIsPracticeRoll();

  const rollProgressTrack = useCallback(
    (
      trackType: TrackTypes,
      trackLabel: string,
      trackTicks: number,
      moveId: string,
      // Rolls for this character rather than the open sheet's, such as a
      // connection's character on a world entry. The caller checks it may
      // edit that character.
      forCharacterId?: string,
    ) => {
      const trackProgress = getProgressScore(trackTicks);

      const challenge1 = getRoll(10);
      const challenge2 = getRoll(10);

      const result = getProgressRollResult(
        trackProgress,
        challenge1,
        challenge2,
      );

      const trackProgressRoll: ITrackProgressRoll = {
        id: createId(),
        logType: LogType.ROLL,
        gameId: gameId ?? "fake-game",
        type: RollType.TrackProgress,
        rollLabel: trackLabel,
        timestamp: new Date(),
        challenge1,
        challenge2,
        trackProgress,
        trackType,
        result,
        characterId:
          forCharacterId ?? (canEditCharacter ? (characterId ?? null) : null),
        uid,
        guidesOnly: false,
        moveId,
      };

      // A practice card has no log id, so it offers no saved roll's actions.
      if (practice) {
        addRollToScreen(undefined, trackProgressRoll, { practice });
      } else {
        addRollToScreen(trackProgressRoll.id, trackProgressRoll);
        addRoll(trackProgressRoll.id, trackProgressRoll).catch(() => {});
      }

      announce(getRollAnnouncement(trackProgressRoll, t, { practice }));

      return result;
    },
    [
      announce,
      addRollToScreen,
      gameId,
      characterId,
      uid,
      canEditCharacter,
      practice,
      t,
      addRoll,
    ],
  );

  return rollProgressTrack;
}
