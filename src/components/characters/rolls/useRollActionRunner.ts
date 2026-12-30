import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { reportCaughtError, useSnackbar } from "providers/SnackbarProvider";

import { useCharacterIdOptional } from "pages/games/characterSheet/hooks/useCharacterId";
import { useMomentumParameters } from "pages/games/characterSheet/hooks/useMomentumResetValue";

import { getRollSummaryNames } from "hooks/useRollSummary";

import { useSetAnnouncement } from "stores/appState.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";
import { useGameLogStore } from "stores/gameLog.store";

import { getRollSummary, getRollTitle } from "lib/rollSummary.lib";

import { RollType } from "repositories/shared.types";

import { IGameLogRoll } from "services/gameLog.service";

import { copyRollToClipboard } from "./copyRollToClipboard";
import { getBurnMomentumResult } from "./rollActions";

/**
 * What a roll's actions do, wherever the roll is shown: the game log, or a
 * recent roll's card. Which of them apply is `getRollActionAvailability`.
 */
export function useRollActionRunner() {
  const { t } = useTranslation();
  const { error, success } = useSnackbar();
  const announce = useSetAnnouncement();

  const currentCharacterId = useCharacterIdOptional();
  const momentum = useGameCharactersStore((store) =>
    currentCharacterId
      ? (store.characters[currentCharacterId]?.momentum ?? 0)
      : 0,
  );
  const momentumResetValue = useMomentumParameters().resetValue;

  const burnMomentumOnLog = useGameLogStore((store) => store.burnMomentumOnLog);
  const setMomentum = useGameCharactersStore(
    (store) => store.updateCharacterMomentum,
  );
  const deleteLog = useGameLogStore((store) => store.deleteLog);

  // A copied roll is announced, and the result says so, for the button to
  // show a check; one that isn't gets a toast saying why.
  const copy = useCallback(
    async (roll: IGameLogRoll): Promise<boolean> => {
      try {
        const outcome = await copyRollToClipboard(roll);
        if (outcome === "unsupported") {
          error(
            t(
              "game.log.roll-copy-unsupported",
              "Copying this roll type is not supported",
            ),
          );
          return false;
        }
        announce(t("game.log.roll-copied", "Copied roll to clipboard"));
        return true;
      } catch {
        error(t("game.log.roll-copy-failed", "Failed to copy roll"));
        return false;
      }
    },
    [t, announce, error],
  );

  const burnMomentum = useCallback(
    (rollId: string, roll: IGameLogRoll) => {
      if (!currentCharacterId || roll.type !== RollType.Stat || !momentum) {
        return;
      }
      const burned = {
        ...roll,
        momentumBurned: momentum,
        result: getBurnMomentumResult(roll, momentum),
      };
      Promise.all([
        burnMomentumOnLog(rollId, momentum, burned.result, roll),
        setMomentum(currentCharacterId, momentumResetValue),
      ])
        .then(() => {
          // The roll's new outcome is read with the toast, once.
          success(t("game.log.momentum-burned", "Burned Momentum"), {
            announcement: t(
              "game.log.momentum-burned-announcement",
              "Burned Momentum. {{summary}}",
              {
                summary: getRollSummary(burned, getRollSummaryNames(burned), t),
              },
            ),
          });
        })
        .catch(reportCaughtError);
    },
    [
      currentCharacterId,
      momentum,
      momentumResetValue,
      burnMomentumOnLog,
      setMomentum,
      success,
      t,
    ],
  );

  // The card leaves the log, so a screen reader hears what went.
  const deleteRoll = useCallback(
    (rollId: string, roll: IGameLogRoll) => {
      const rollName = getRollTitle(roll, getRollSummaryNames(roll));
      deleteLog(rollId)
        .then(() => {
          announce(
            t("game.log.roll-deleted", "Deleted {{rollName}}", { rollName }),
          );
        })
        .catch(reportCaughtError);
    },
    [deleteLog, announce, t],
  );

  return { copy, burnMomentum, deleteRoll, currentCharacterId, momentum };
}
