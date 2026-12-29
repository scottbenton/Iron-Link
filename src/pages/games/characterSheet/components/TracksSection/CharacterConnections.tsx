import { useState } from "react";
import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";
import { NewConnectionDialog } from "components/worlds/bonds/NewConnectionDialog";
import { toConnectionItem } from "components/worlds/bonds/toConnectionItem";
import {
  getConnectionMembers,
  useConnectionMenuActions,
} from "components/worlds/bonds/useConnectionMenuActions";
import { useWorldBondActions } from "components/worlds/bonds/useWorldBondActions";
import { useWorldBondCharacters } from "components/worlds/bonds/useWorldBondCharacters";
import { useWorldBondMechanics } from "components/worlds/bonds/useWorldBondMechanics";
import { useWorldEntryNotesLinkProps } from "components/worlds/bonds/useWorldEntryNotesLinkProps";

import { ConnectionsSection } from "ui/game/TracksPanel";

import { useGameIdOptional } from "pages/games/gamePageLayout/hooks/useGameId";
import { useRollCompleteProgressTrack } from "pages/games/hooks/useRollCompleteProgressTrack";

import { useChallengeRanks } from "hooks/datasworn/useChallengeRanks";

import { useChallengeRankRules } from "stores/dataswornTree.store";
import { useGameCharacter } from "stores/gameCharacters.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";
import {
  useCharacterConnections,
  useListenToGameConnections,
  useWorldEntryBondsStore,
} from "stores/worldEntryBonds.store";

import { getChallengeRank } from "lib/challengeRanks.lib";
import { CONNECTION_TRACK_TYPE } from "lib/trackTypes.lib";
import { WorldBondMechanics } from "lib/worldBonds.lib";

import { useCanEditCharacter } from "../../hooks/useCanEditCharacter";
import { useCharacterIdOptional } from "../../hooks/useCharacterId";
import { useGameWorldId } from "../NotesSection/hooks/useGameWorld";

// The open character's connections (its own and the party's) with NPCs of
// the game's world, under its other tracks. Bonded ones are hidden unless
// asked for, like completed tracks.
export function CharacterConnections() {
  const characterId = useCharacterIdOptional();
  const worldId = useGameWorldId();
  const gameId = useGameIdOptional();
  const mechanics = useWorldBondMechanics();

  if (!characterId || !worldId || !gameId || mechanics?.kind !== "connection") {
    return null;
  }
  return (
    <CharacterConnectionsSection
      characterId={characterId}
      worldId={worldId}
      gameId={gameId}
      mechanics={mechanics}
    />
  );
}

// Each connection is marked and forged here as on the NPC, and named by the
// NPC. Its menu shares it or keeps it for one character, removes it and
// changes the rank.
function CharacterConnectionsSection({
  characterId,
  worldId,
  gameId,
  mechanics,
}: {
  characterId: string;
  worldId: string;
  gameId: string;
  mechanics: WorldBondMechanics;
}) {
  const { t } = useTranslation();
  const characterName = useGameCharacter((character) => character?.name) ?? "";
  const canAdd = useCanEditCharacter();
  const characters = useWorldBondCharacters();
  const actions = useWorldBondActions(mechanics);
  const getMenuActions = useConnectionMenuActions(actions);
  const rollProgress = useRollCompleteProgressTrack();
  const ranks = useChallengeRanks();
  const rankRules = useChallengeRankRules();
  const getEntryLinkProps = useWorldEntryNotesLinkProps(worldId);
  const [creating, setCreating] = useState(false);

  useListenToGameConnections(gameId);
  const entries = useWorldEntriesStore((store) => store.entryState.entries);
  const gameConnections = useWorldEntryBondsStore((store) => store.connections);
  const connections = useCharacterConnections(gameId, characterId)
    .filter(
      (connection) =>
        connection.worldId === worldId && entries[connection.entryId],
    )
    .sort((a, b) =>
      entries[a.entryId].name.localeCompare(entries[b.entryId].name),
    );
  const loaded = useWorldEntryBondsStore(
    (store) => store.loading[`game:${gameId}`] === false,
  );
  // The section decides whether it starts open from its count, so it waits
  // for the connections.
  if (!loaded) return null;

  const rows = connections.map((connection) => {
    const entry = entries[connection.entryId];
    const members = getConnectionMembers(connection, characters);
    // Sharing waits until no one else in the game has their own connection
    // with the entry.
    const othersConnected =
      Object.values(gameConnections).filter(
        (other) =>
          other.gameId === connection.gameId && other.entryId === entry.id,
      ).length > 1;
    const menuActions = getMenuActions(
      entry.name,
      connection,
      characters,
      othersConnected,
    );
    const linkProps = getEntryLinkProps(entry);
    const item = toConnectionItem(connection, {
      rank: getChallengeRank(connection.rank, rankRules),
      label: entry.name,
      description:
        connection.characterId === null
          ? t("character.bonds.party", "Shared with the party")
          : undefined,
      linkRender: linkProps && <LinkComponent {...linkProps} />,
      editable: members.some((member) => member.canEdit),
      menuActions,
    });
    return { connection, entry, members, menuActions, item };
  });
  const rowFor = (id: string) => rows.find((row) => row.connection.id === id);

  return (
    <>
      <ConnectionsSection
        connections={rows.map((row) => row.item)}
        moves={mechanics.connectionMoves}
        onAdd={canAdd ? () => setCreating(true) : undefined}
        onTicksChange={(id, ticks) => actions.updateConnection(id, { ticks })}
        onBondedChange={(id, bonded) => {
          const row = rowFor(id);
          if (row) actions.setBonded(row.connection, row.members, bonded);
        }}
        ranks={ranks}
        onRankChange={(id, rank) => {
          if (rowFor(id)?.connection.rank !== rank) {
            actions.updateConnection(id, { rank });
          }
        }}
        onAction={(id, key) =>
          rowFor(id)
            ?.menuActions.find((action) => action.key === key)
            ?.onClick()
        }
        onRoll={(id, moveId) => {
          const row = rowFor(id);
          if (!row) return;
          rollProgress(
            CONNECTION_TRACK_TYPE,
            t("worlds.bonds.roll-label", "{{character}} and {{entry}}", {
              character: characterName,
              entry: row.entry.name,
            }),
            row.connection.ticks,
            moveId,
            characterId,
          );
        }}
      />
      {creating && (
        <NewConnectionDialog
          onClose={() => setCreating(false)}
          gameId={gameId}
          worldId={worldId}
          characterId={characterId}
          characterName={characterName}
          canShare={characters.length > 1}
          onCreate={actions.makeConnection}
        />
      )}
    </>
  );
}
