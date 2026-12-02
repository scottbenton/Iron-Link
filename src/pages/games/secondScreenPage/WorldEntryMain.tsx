import { WorldEntryIcon } from "components/worlds/entries/WorldEntryIcon";
import { WorldMapScreen } from "components/worlds/maps/WorldMapScreen";

import { Progress } from "ui/components/Progress";
import { Text } from "ui/components/Text";
import { Stack } from "ui/primitives";

import { useGameStore } from "stores/game.store";
import { useListenToWorld } from "stores/world.store";
import { useListenToWorldConfiguration } from "stores/worldCategories.store";
import {
  useListenToWorldEntries,
  useWorldEntriesStore,
} from "stores/worldEntries.store";

import { ReadPermissions } from "repositories/shared.types";

import { WorldEntriesService } from "services/worldEntries.service";

import { Default } from "./Default";
import { NoteImageMain } from "./NoteImageMain";

export interface WorldEntryMainProps {
  worldId: string;
  entryId: string;
  // Its map, rather than its picture and name.
  map?: boolean;
}

// A world entry on the second screen, shown like a character: its picture
// with its name, or its icon and name when it has no picture. An entry only
// Guides can see, or one from a world this game no longer uses, shows the
// game's default screen instead. Sent as a map, it shows the entry's map.
export function WorldEntryMain(props: WorldEntryMainProps) {
  const { worldId, entryId, map } = props;

  const gameWorldId = useGameStore((store) => store.game?.worldId);
  const linked = gameWorldId === worldId;
  // The world's permission decides which entries load; its configuration holds
  // the category icon an entry without its own falls back to.
  useListenToWorld(linked ? worldId : undefined);
  useListenToWorldConfiguration(linked ? worldId : undefined);
  useListenToWorldEntries(linked ? worldId : undefined);

  const entry = useWorldEntriesStore(
    (store) => store.entryState.entries[entryId],
  );
  const loading = useWorldEntriesStore((store) => store.entryState.loading);

  if (!linked) return <Default />;
  if (loading) return <Progress css={{ flex: "1 1 auto" }} />;
  if (!entry || entry.readPermissions === ReadPermissions.OnlyGuides)
    return <Default />;

  if (map) return <WorldMapScreen entry={entry} fallback={<Default />} />;

  if (entry.imageFilename)
    return (
      <NoteImageMain
        url={WorldEntriesService.getWorldEntryImageUrl(
          entry.worldId,
          entry.id,
          entry.imageFilename,
        )}
        label={entry.name}
      />
    );
  return (
    <Stack flex="1 1 auto" align="center" justify="center" gap="4" padding="8">
      <WorldEntryIcon entry={entry} size="xlarge" />
      <Text variant="display" as="h1" align="center">
        {entry.name}
      </Text>
    </Stack>
  );
}
