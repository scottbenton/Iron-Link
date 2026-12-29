import { RollCard } from "ui/game/RollCard";
import { RulesText } from "ui/game/RulesText";

import { useMove } from "hooks/datasworn/useMove";
import { getRollSummaryNames } from "hooks/useRollSummary";

import { useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";
import { useUserNameWithStatus } from "stores/users.store";

import { toRollData } from "lib/rollSummary.lib";

import { RollType } from "repositories/shared.types";

import { IGameLogRoll } from "services/gameLog.service";

import { getMoveOutcomeText } from "./getMoveOutcomeText";

/**
 * A roll in a note: one row showing the roll, a move's dice and outcome or
 * an oracle's roll and result. A move opens to its outcome text when the
 * game holds the move. It is a record, so it offers no actions.
 */
export function LogEntryRoll(props: { roll: IGameLogRoll }) {
  const { roll } = props;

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

  const move = useMove("moveId" in roll ? (roll.moveId ?? "") : "");
  const outcomeText =
    roll.type === RollType.Stat ||
    roll.type === RollType.TrackProgress ||
    roll.type === RollType.SpecialTrackProgress
      ? getMoveOutcomeText(move, roll.result)
      : undefined;

  return (
    <RollCard
      roll={toRollData(roll, getRollSummaryNames(roll))}
      eyebrow={author}
      summaryPrefix={author}
      details={
        outcomeText ? (
          <RulesText markdown={outcomeText} size="sm" color="muted" />
        ) : undefined
      }
      variant="note"
      // A note gives the roll its whole column.
      css={{ "--roll-card-max-width": "none" }}
    />
  );
}
