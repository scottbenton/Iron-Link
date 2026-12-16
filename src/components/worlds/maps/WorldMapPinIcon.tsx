import { IWorldEntry } from "services/worldEntries.service";

import { WorldEntryIcon } from "../entries/WorldEntryIcon";

// A pin's icon: the entry's picture or icon, else one for its Location Type,
// else its category's icon, as everywhere else the entry shows. A generated
// planet is drawn as large as a picture would be, its ring or flares
// reaching past the pin.
export function WorldMapPinIcon({ entry }: { entry: IWorldEntry }) {
  return <WorldEntryIcon entry={entry} size="small" spill />;
}
