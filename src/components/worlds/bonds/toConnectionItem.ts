import { ReactElement } from "react";

import type { ProgressRank } from "ui/game/ProgressTrack";
import type { ConnectionItem } from "ui/game/TracksPanel";

import type { IWorldEntryConnection } from "services/worldEntryBonds.service";

import type { WorldConnectionMenuAction } from "./worldConnectionMenuAction";

// A connection as the library's connection track shows it. The app's
// difficulties and the library's ranks share their values.
export function toConnectionItem(
  connection: IWorldEntryConnection,
  options: {
    // The track's name: who shares it, or the entry.
    label: string;
    description?: string;
    // Makes the label a link, such as to the entry from the character sheet.
    linkRender?: ReactElement;
    editable: boolean;
    menuActions: WorldConnectionMenuAction[];
  },
): ConnectionItem {
  return {
    id: connection.id,
    label: options.label,
    description: options.description,
    linkRender: options.linkRender,
    rank: connection.rank as ProgressRank,
    ticks: connection.ticks,
    bonded: connection.bonded,
    editable: options.editable,
    menuActions: options.menuActions.map((action) => ({
      key: action.key,
      label: action.label,
      description: action.secondary,
      disabled: action.disabled,
    })),
  };
}
