import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";

import { useGameIdOptional } from "pages/games/gamePageLayout/hooks/useGameId";

import {
  useEntryBonds,
  useListenToEntryBonds,
} from "stores/worldEntryBonds.store";

import { IWorldEntry } from "services/worldEntries.service";

import { WorldEntryBondList } from "./WorldEntryBondList";
import { WorldEntryConnections } from "./WorldEntryConnections";
import { useWorldBondActions } from "./useWorldBondActions";
import { useWorldBondCharacters } from "./useWorldBondCharacters";
import { useWorldBondMechanics } from "./useWorldBondMechanics";

// The game's characters and their bonds with an entry, in the terms of the
// game's rules: a checkbox per character for Ironlands bonds, a track per
// connection for Starforged connections, each one character's or the whole
// party's. Outside a game there are no characters to show, so it says where
// bonds live instead.
export function WorldEntryBonds({ entry }: { entry: IWorldEntry }) {
  const gameId = useGameIdOptional();
  if (!gameId) return <WorldEntryBondsElsewhere />;
  return <GameWorldEntryBonds entry={entry} gameId={gameId} />;
}

function WorldEntryBondsElsewhere() {
  const { t } = useTranslation();
  return (
    <Alert tone="info">
      {t(
        "worlds.bonds.elsewhere",
        "Bonds belong to characters, so they show when you open this world from a game's Notes tab.",
      )}
    </Alert>
  );
}

function GameWorldEntryBonds({
  entry,
  gameId,
}: {
  entry: IWorldEntry;
  gameId: string;
}) {
  const mechanics = useWorldBondMechanics();
  useListenToEntryBonds(mechanics?.kind === "bond" ? entry.id : undefined);
  const characters = useWorldBondCharacters();
  const bonds = useEntryBonds(entry.id).filter((bond) =>
    characters.some((character) => character.id === bond.characterId),
  );
  const actions = useWorldBondActions(mechanics);

  if (!mechanics || characters.length === 0) return null;

  if (mechanics.kind === "bond") {
    return (
      <WorldEntryBondList
        entry={entry}
        characters={characters}
        bonds={bonds}
        onToggle={(characterId, bonded) =>
          actions.setBond({ entryId: entry.id, characterId }, bonded)
        }
      />
    );
  }
  return (
    <WorldEntryConnections
      entry={entry}
      gameId={gameId}
      characters={characters}
      mechanics={mechanics}
    />
  );
}
