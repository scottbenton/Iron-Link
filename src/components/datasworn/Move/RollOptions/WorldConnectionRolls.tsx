import { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { getConnectionMembers } from "components/worlds/bonds/useConnectionMenuActions";
import { useWorldBondActions } from "components/worlds/bonds/useWorldBondActions";
import { useWorldBondCharacters } from "components/worlds/bonds/useWorldBondCharacters";
import { useWorldBondMechanics } from "components/worlds/bonds/useWorldBondMechanics";

import { Checkbox } from "ui/components/Checkbox";

import { useGameWorldId } from "pages/games/characterSheet/components/NotesSection/hooks/useGameWorld";
import { useCharacterIdOptional } from "pages/games/characterSheet/hooks/useCharacterId";
import { useGameIdOptional } from "pages/games/gamePageLayout/hooks/useGameId";
import { useRollCompleteProgressTrack } from "pages/games/hooks/useRollCompleteProgressTrack";

import { useChallengeRankRules } from "stores/dataswornTree.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";
import {
  useCharacterConnections,
  useListenToGameConnections,
} from "stores/worldEntryBonds.store";

import { getChallengeRank } from "lib/challengeRanks.lib";
import { CONNECTION_TRACK_TYPE } from "lib/trackTypes.lib";

import { TrackRollPicker } from "./TrackRollPicker";

// The open character's world connections as targets for a connection
// progress move (Forge a Bond), picked like any other track, with the chosen
// connection's Bonded checkbox beside its roll.
export interface WorldConnectionRollsProps {
  moveId: string;
  moveName: string;
  /** Shown instead when the character has no connection to roll. */
  emptyMessage?: ReactNode;
}

export function WorldConnectionRolls(props: WorldConnectionRollsProps) {
  const { moveId, moveName, emptyMessage } = props;
  const { t } = useTranslation();
  const characterId = useCharacterIdOptional();
  const worldId = useGameWorldId();
  const gameId = useGameIdOptional();
  useListenToGameConnections(worldId ? gameId : undefined);
  const entries = useWorldEntriesStore((store) => store.entryState.entries);
  const connections = useCharacterConnections(gameId, characterId)
    .filter(
      (connection) =>
        connection.worldId === worldId && !!entries[connection.entryId],
    )
    .sort((a, b) =>
      entries[a.entryId].name.localeCompare(entries[b.entryId].name),
    );
  const rankRules = useChallengeRankRules();
  const rollTrackProgress = useRollCompleteProgressTrack();
  const characters = useWorldBondCharacters();
  const actions = useWorldBondActions(useWorldBondMechanics());

  if (!worldId || connections.length === 0) return emptyMessage ?? null;

  return (
    <TrackRollPicker
      moveName={moveName}
      label={t("datasworn.move.world-connection", "Connection")}
      choices={connections.map((connection) => ({
        id: connection.entryId,
        label: entries[connection.entryId].name,
        ticks: connection.ticks,
        rank: getChallengeRank(connection.rank, rankRules),
        connection,
      }))}
      onRoll={(choice) =>
        rollTrackProgress(
          CONNECTION_TRACK_TYPE,
          choice.label,
          choice.ticks,
          moveId,
        )
      }
      renderEndAction={({ connection }) => {
        // A strong hit makes the connection a bond, so it can be marked here
        // without leaving the move.
        const members = getConnectionMembers(connection, characters);
        if (!members.some((member) => member.canEdit)) return null;
        return (
          <Checkbox
            label={t("worlds.bonds.bonded", "Bonded")}
            checked={connection.bonded}
            onCheckedChange={(checked) =>
              actions.setBonded(connection, members, checked)
            }
          />
        );
      }}
    />
  );
}
