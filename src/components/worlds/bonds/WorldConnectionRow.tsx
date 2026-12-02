import { ReactElement } from "react";

import { ConnectionEntry } from "ui/game/TracksPanel";

import { WorldBondMove } from "lib/worldBonds.lib";

import { Difficulty } from "repositories/tracks.repository";

import type { IWorldEntryConnection } from "services/worldEntryBonds.service";

import { toConnectionItem } from "./toConnectionItem";
import type { WorldConnectionMenuAction } from "./worldConnectionMenuAction";

// One connection on an entry's page: its rank and track (whose + marks
// progress by the rank), the rules' connection roll (Starforged's Forge a
// Bond, for people who let the app roll) and Bonded, which anyone who rolled
// their own dice ticks by hand. Its menu shares it with the party or keeps it
// for one character, removes it, and changes the rank.
export function WorldConnectionRow({
  connection,
  label,
  linkRender,
  description,
  canEdit,
  connectionMoves,
  onRollMove,
  onTicksChange,
  onBondedChange,
  onRankChange,
  menuActions,
}: {
  connection: IWorldEntryConnection;
  // The track's name, read with its rank: who shares it, or the entry.
  label: string;
  // Makes the label a link, such as to the entry from the character sheet.
  linkRender?: ReactElement;
  description?: string;
  canEdit: boolean;
  // Progress moves to roll against the connection, by name.
  connectionMoves: WorldBondMove[];
  onRollMove: (moveId: string) => void;
  onTicksChange: (ticks: number) => void;
  onBondedChange: (bonded: boolean) => void;
  onRankChange: (rank: Difficulty) => void;
  // Who shares it and removing it, shown above the rank in the menu.
  menuActions: WorldConnectionMenuAction[];
}) {
  return (
    <ConnectionEntry
      connection={toConnectionItem(connection, {
        label,
        description,
        linkRender,
        editable: canEdit,
        menuActions,
      })}
      moves={connectionMoves}
      onRoll={(_, moveId) => onRollMove(moveId)}
      onTicksChange={(_, ticks) => onTicksChange(ticks)}
      onBondedChange={(_, bonded) => onBondedChange(bonded)}
      onRankChange={(_, rank) => {
        if (rank !== connection.rank) onRankChange(rank as Difficulty);
      }}
      onAction={(_, key) =>
        menuActions.find((action) => action.key === key)?.onClick()
      }
    />
  );
}
