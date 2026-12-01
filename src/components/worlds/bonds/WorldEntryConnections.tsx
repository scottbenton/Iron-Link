import { useTranslation } from "react-i18next";

import { Box, Stack } from "ui/primitives";

import { useRollCompleteProgressTrack } from "pages/games/hooks/useRollCompleteProgressTrack";

import {
  useEntryConnections,
  useListenToGameConnections,
} from "stores/worldEntryBonds.store";

import { WorldBondMechanics } from "lib/worldBonds.lib";

import { TrackTypes } from "repositories/tracks.repository";

import { IWorldEntry } from "services/worldEntries.service";

import {
  ConnectionTarget,
  CreateConnectionButton,
} from "./CreateConnectionButton";
import { WorldBondSection } from "./WorldBondSection";
import { WorldConnectionRow } from "./WorldConnectionRow";
import {
  getConnectionMembers,
  useConnectionMenuActions,
} from "./useConnectionMenuActions";
import { useWorldBondActions } from "./useWorldBondActions";
import { WorldBondCharacter } from "./useWorldBondCharacters";
import { formatNames } from "./worldBondLabels";

// An entry's Starforged connections: the party's, then each character's,
// with a button to make one for whoever has none yet.
export function WorldEntryConnections({
  entry,
  gameId,
  characters,
  mechanics,
}: {
  entry: IWorldEntry;
  gameId: string;
  characters: WorldBondCharacter[];
  mechanics: WorldBondMechanics;
}) {
  const { t } = useTranslation();
  const actions = useWorldBondActions(mechanics);
  const getMenuActions = useConnectionMenuActions(actions);
  const rollProgress = useRollCompleteProgressTrack();
  useListenToGameConnections(gameId);
  const connections = useEntryConnections(gameId, entry.id);
  const party = connections.find(
    (connection) => connection.characterId === null,
  );
  // The party's first, then each character's, by name.
  const listed = [
    ...(party ? [party] : []),
    ...characters.flatMap((character) =>
      connections.filter(
        (connection) => connection.characterId === character.id,
      ),
    ),
  ];
  // Characters this person may edit who could make a connection.
  const unconnected = party
    ? []
    : characters.filter(
        (character) =>
          character.canEdit &&
          !connections.some(
            (connection) => connection.characterId === character.id,
          ),
      );
  // Who a new connection can be for: the party while no one has one, and
  // each of those characters.
  const targets: ConnectionTarget[] = [
    ...(connections.length === 0 &&
    characters.length > 1 &&
    characters.some((character) => character.canEdit)
      ? [
          {
            characterId: null,
            label: t("worlds.bonds.connect-party", "For the party"),
          },
        ]
      : []),
    ...unconnected.map((character) => ({
      characterId: character.id,
      label: t("worlds.bonds.connect-named", "For {{name}}", {
        name: character.name,
      }),
    })),
  ];

  if (listed.length === 0 && targets.length === 0) return null;

  return (
    <WorldBondSection
      title={t("worlds.bonds.connections", "Connections")}
      description={
        listed.length === 0
          ? t(
              "worlds.bonds.connections-empty",
              "No character has a connection with {{entry}} yet.",
              { entry: entry.name },
            )
          : undefined
      }
    >
      <Stack gap="6">
        {listed.map((connection) => {
          const members = getConnectionMembers(connection, characters);
          const label =
            connection.characterId === null
              ? t("worlds.bonds.party", "The Party")
              : formatNames(
                  members.map((member) => member.name),
                  t,
                );
          const editor = members.find((member) => member.canEdit);
          return (
            <WorldConnectionRow
              key={connection.id}
              connection={connection}
              label={label}
              canEdit={!!editor}
              connectionMoves={mechanics.connectionMoves}
              onRollMove={(moveId) =>
                rollProgress(
                  TrackTypes.BondProgress,
                  t("worlds.bonds.roll-label", "{{character}} and {{entry}}", {
                    character: label,
                    entry: entry.name,
                  }),
                  connection.ticks,
                  moveId,
                  editor?.id,
                )
              }
              onTicksChange={(ticks) =>
                actions.updateConnection(connection.id, { ticks })
              }
              onBondedChange={(bonded) =>
                actions.setBonded(connection, members, bonded)
              }
              onRankChange={(rank) =>
                actions.updateConnection(connection.id, { rank })
              }
              menuActions={getMenuActions(
                entry.name,
                connection,
                characters,
                connections.length > 1,
              )}
            />
          );
        })}
        {targets.length > 0 && (
          <Box>
            <CreateConnectionButton
              targets={targets}
              askTarget={characters.length > 1}
              onCreate={(characterId, rank) =>
                actions.makeConnection({
                  entryId: entry.id,
                  gameId,
                  characterId,
                  rank,
                })
              }
            />
          </Box>
        )}
      </Stack>
    </WorldBondSection>
  );
}
