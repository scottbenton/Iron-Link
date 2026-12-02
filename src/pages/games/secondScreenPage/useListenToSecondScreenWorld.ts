import { useGameStore } from "stores/game.store";
import { useListenToWorld } from "stores/world.store";
import { useListenToWorldConfiguration } from "stores/worldCategories.store";
import { useListenToWorldEntries } from "stores/worldEntries.store";

import { ISecondScreenDisplay } from "services/secondScreen.service";

/**
 * The world the second screen shows an entry of, or undefined when it shows
 * none, or an entry from a world this game no longer uses.
 */
export function getSecondScreenWorldId(
  settings: ISecondScreenDisplay,
  gameWorldId: string | null | undefined,
) {
  if (settings?.type !== "world_entry") return undefined;
  return settings.worldId === gameWorldId ? settings.worldId : undefined;
}

/**
 * Listens to the world of the entry on the second screen. The page calls it
 * once, outside the screen that fades between settings, so switching from an
 * entry's picture to its map (or to another entry) keeps one subscription:
 * the world stores do not share one, and each listener's cleanup resets the
 * store the next screen is already reading.
 */
export function useListenToSecondScreenWorld(settings: ISecondScreenDisplay) {
  const gameWorldId = useGameStore((store) => store.game?.worldId);
  const worldId = getSecondScreenWorldId(settings, gameWorldId);

  // The world's permission decides which entries load; its configuration holds
  // the category icon an entry without its own falls back to.
  useListenToWorld(worldId);
  useListenToWorldConfiguration(worldId);
  useListenToWorldEntries(worldId);
}
