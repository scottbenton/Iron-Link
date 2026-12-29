import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import type { RollCardAction } from "ui/game/RollCard";
import {
  CheckIcon,
  CopyIcon,
  DiceFiveIcon,
  FileTextIcon,
  FireIcon,
  TrashIcon,
} from "ui/icons";

import { useSendToNote } from "pages/games/characterSheet/components/NotesSection/hooks/useSendToNote";
import { useGameIdOptional } from "pages/games/gamePageLayout/hooks/useGameId";

import { getRollSummaryNames } from "hooks/useRollSummary";

import { useUID } from "stores/auth.store";
import { getCharacterAccess } from "stores/characterAccess";
import { GamePermission, useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";

import { getRollTitle } from "lib/rollSummary.lib";

import { IGameLogRoll } from "services/gameLog.service";

import { canChangeRoll, getRollActionAvailability } from "./rollActions";
import { useOpenRollReroll } from "./rollRerollContext";
import { useRollActionRunner } from "./useRollActionRunner";

// How long Send to Note shows its check, as long as `CopyButton` shows its.
const SENT_CHECK_MS = 2000;

/**
 * The actions this person may take on a saved roll's card: Copy always,
 * Send to Note when the open note can take the roll, Burn Momentum, Reroll
 * and Delete where they apply, Reroll and Delete in the card's ⋯ menu. A
 * roll not saved to a game log has none.
 */
export function useRollCardActions(): (
  rollId: string | undefined,
  roll: IGameLogRoll,
) => RollCardAction[] {
  const { t } = useTranslation();
  const gameId = useGameIdOptional();
  const uid = useUID();
  const gamePermission = useGameStore((state) => state.gamePermissions);
  const characters = useGameCharactersStore((state) => state.characters);
  const runner = useRollActionRunner();
  const openReroll = useOpenRollReroll();
  const { canSend: canSendToNote, send: sendToNote } = useSendToNote();

  // Rolls just sent to a note, whose Send to Note shows a check for a moment,
  // the way `CopyButton` does.
  const [sentRollIds, setSentRollIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const sentTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const timers = sentTimers.current;
    return () => timers.forEach(clearTimeout);
  }, []);
  const showSent = useCallback((rollId: string) => {
    clearTimeout(sentTimers.current.get(rollId));
    setSentRollIds((ids) => new Set(ids).add(rollId));
    sentTimers.current.set(
      rollId,
      setTimeout(() => {
        sentTimers.current.delete(rollId);
        setSentRollIds((ids) => {
          const rest = new Set(ids);
          rest.delete(rollId);
          return rest;
        });
      }, SENT_CHECK_MS),
    );
  }, []);

  return useCallback(
    (rollId, roll) => {
      if (!gameId || !rollId) return [];

      const character = roll.characterId
        ? characters[roll.characterId]
        : undefined;
      const canEditRollCharacter = getCharacterAccess({
        uid,
        ownerId: character?.uid,
        editPermissions: character?.editPermissions,
        gamePermission,
      }).canEdit;
      const available = getRollActionAvailability(roll, {
        canChangeRoll: canChangeRoll(roll, uid, canEditRollCharacter),
        canDeleteRolls: gamePermission === GamePermission.Guide,
        currentCharacterId: runner.currentCharacterId,
        momentum: runner.momentum,
      });

      const actions: RollCardAction[] = [
        {
          id: "copy",
          label: t("datasworn.roll-card.copy", "Copy"),
          icon: <CopyIcon />,
          onClick: () => runner.copy(roll),
        },
      ];
      // Beside Copy, where it stays put as Burn Momentum comes and goes.
      if (canSendToNote(roll)) {
        const sent = sentRollIds.has(rollId);
        actions.push({
          id: "send-to-note",
          label: sent
            ? t("datasworn.roll-card.sent-to-note", "Sent to Note")
            : t("datasworn.roll-card.send-to-note", "Send to Note"),
          icon: sent ? <CheckIcon weight="bold" /> : <FileTextIcon />,
          onClick: () => {
            const wentIn = sendToNote({
              id: rollId,
              guidesOnly: roll.guidesOnly,
              name: getRollTitle(roll, getRollSummaryNames(roll)),
            });
            if (wentIn) showSent(rollId);
          },
        });
      }
      if (available.burnMomentum) {
        actions.push({
          id: "burn-momentum",
          label: t("datasworn.roll-card.burn-momentum", "Burn Momentum"),
          icon: <FireIcon />,
          onClick: () => runner.burnMomentum(rollId, roll),
        });
      }
      if (available.reroll && openReroll) {
        actions.push({
          id: "reroll",
          label: t("datasworn.roll-card.reroll", "Reroll"),
          icon: <DiceFiveIcon />,
          onClick: () => openReroll(rollId, roll),
          inMenu: true,
        });
      }
      if (available.delete) {
        actions.push({
          id: "delete",
          label: t("datasworn.roll-card.delete", "Delete"),
          icon: <TrashIcon />,
          onClick: () => runner.deleteRoll(rollId, roll),
          inMenu: true,
          tone: "danger",
        });
      }
      return actions;
    },
    [
      t,
      gameId,
      uid,
      gamePermission,
      characters,
      runner,
      openReroll,
      canSendToNote,
      sendToNote,
      sentRollIds,
      showSent,
    ],
  );
}
