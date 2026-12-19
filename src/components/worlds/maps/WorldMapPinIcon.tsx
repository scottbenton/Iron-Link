import { IWorldEntry } from "services/worldEntries.service";

import { WorldEntryIcon } from "../entries/WorldEntryIcon";

// A pin's icon: the entry's picture or icon, else one for its Location Type,
// else its category's icon, as everywhere else the entry shows.
export function WorldMapPinIcon({
  entry,
  spill,
}: {
  entry: IWorldEntry;
  /** A generated planet's ring or flares may reach past the icon, as on a pin. */
  spill?: boolean;
}) {
  return <WorldEntryIcon entry={entry} size="small" spill={spill} />;
}
