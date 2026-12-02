import { useTranslation } from "react-i18next";

import { RollCard, RollCardAction } from "ui/game/RollCard";
import { RulesText } from "ui/game/RulesText";
import { BookOpenIcon } from "ui/icons";

import { useMove } from "hooks/datasworn/useMove";
import { getRollSummaryNames } from "hooks/useRollSummary";

import { useAppState } from "stores/appState.store";
import { useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";
import { useUserNameWithStatus } from "stores/users.store";

import { toRollData } from "lib/rollSummary.lib";

import { RollType } from "repositories/shared.types";

import { IGameLogRoll } from "services/gameLog.service";

import { getMoveOutcomeText } from "./getMoveOutcomeText";

function getDataswornId(roll: IGameLogRoll) {
  if ("moveId" in roll) return { kind: "move" as const, id: roll.moveId };
  if ("oracleId" in roll) return { kind: "oracle" as const, id: roll.oracleId };
  return undefined;
}

/**
 * A roll in a note: closed to its title and outcome, and opened to the dice
 * with the move's outcome text beside them where the note is wide enough.
 */
export function LogEntryRoll(props: { roll: IGameLogRoll }) {
  const { roll } = props;
  const { t } = useTranslation();
  const openDataswornDialog = useAppState((state) => state.openDataswornDialog);

  // Who rolled it, once the game has more than one character or player.
  const hasMoreThanOneUser = useGameStore(
    (store) => Object.keys(store.gamePlayers ?? {}).length > 1,
  );
  const hasMoreThanOneCharacter = useGameCharactersStore(
    (store) => Object.keys(store.characters).length > 1,
  );
  const userName = useUserNameWithStatus(roll.uid ?? "").name;
  const characterName = useGameCharactersStore((store) =>
    roll.characterId ? store.characters[roll.characterId]?.name : undefined,
  );
  const author =
    hasMoreThanOneCharacter && characterName
      ? characterName
      : hasMoreThanOneUser && userName
        ? userName
        : undefined;

  const source = getDataswornId(roll);
  const move = useMove(source?.kind === "move" ? (source.id ?? "") : "");
  const outcomeText =
    roll.type === RollType.Stat ||
    roll.type === RollType.TrackProgress ||
    roll.type === RollType.SpecialTrackProgress
      ? getMoveOutcomeText(move, roll.result)
      : undefined;

  const actions: RollCardAction[] = [];
  if (source?.id) {
    const id = source.id;
    actions.push({
      id: "view",
      label:
        source.kind === "move"
          ? t("gameLog.view-move", "View Move")
          : t("gameLog.view-oracle", "View Oracle"),
      icon: <BookOpenIcon />,
      onClick: () => openDataswornDialog(id),
    });
  }

  return (
    <RollCard
      roll={toRollData(roll, getRollSummaryNames(roll))}
      actions={actions}
      eyebrow={author}
      summaryPrefix={author}
      details={
        outcomeText ? (
          <RulesText markdown={outcomeText} size="sm" color="muted" />
        ) : undefined
      }
      collapsible
      // A note gives the roll its whole column.
      css={{ "--roll-card-max-width": "none" }}
    />
  );
}
