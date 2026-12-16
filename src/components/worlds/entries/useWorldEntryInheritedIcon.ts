import { useShallow } from "zustand/react/shallow";

import { IconDefinition } from "types/Icon.type";

import { useWorldSettingKey } from "stores/world.store";
import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import {
  STARFORGED_LOOK_FIELDS,
  STARFORGED_SETTING_KEY,
  StarforgedLook,
  StarforgedLookValues,
  getStarforgedLook,
} from "lib/pixelArt/starforgedLooks";
import { getLocationTypeIcon } from "lib/worldMap/locationTypeIcons";

import { IWorldEntry } from "services/worldEntries.service";

type EntryRef = Pick<IWorldEntry, "id" | "worldId" | "categoryId">;

const LOCATION_TYPE_FIELDS = ["locationType"] as const;

// The icon an entry shows when it has none of its own: one for its Location
// Type, else its category's icon. In a Starforged world a planet, star or
// sector also gets a generated look from its fields, carried in `generated`
// over that icon, which stays the fallback. The entry's icon and its icon
// picker both read this, so the picker opens on what the entry is showing.
export function useWorldEntryInheritedIcon(
  entry: EntryRef,
): IconDefinition | null {
  const categoryIcon = useWorldCategoriesStore(
    (store) => store.categories[entry.categoryId]?.icon ?? null,
  );
  const settingKey = useWorldSettingKey(entry.worldId);
  const starforged = settingKey === STARFORGED_SETTING_KEY;
  const values = useWorldEntryFieldTexts(
    entry,
    starforged ? STARFORGED_LOOK_FIELDS : LOCATION_TYPE_FIELDS,
  );
  const icon =
    getLocationTypeIcon(values.locationType, settingKey) ?? categoryIcon;
  const look = starforged ? getStarforgedLook(entry.id, values) : null;
  if (!look) return icon;
  return {
    key: icon?.key ?? null,
    color: icon?.color ?? null,
    generated: look.planet,
  };
}

// The generated look a Starforged entry takes from its fields, or null.
export function useWorldEntryStarforgedLook(
  entry: EntryRef,
): StarforgedLook | null {
  const starforged =
    useWorldSettingKey(entry.worldId) === STARFORGED_SETTING_KEY;
  const values = useWorldEntryFieldTexts(
    entry,
    starforged ? STARFORGED_LOOK_FIELDS : [],
  );
  return starforged ? getStarforgedLook(entry.id, values) : null;
}

// The entry's text in each of its category's fields with these keys. A
// select's first choice stands for it.
function useWorldEntryFieldTexts(
  entry: Pick<IWorldEntry, "id" | "categoryId">,
  keys: readonly string[],
): StarforgedLookValues {
  const fieldIds = useWorldCategoriesStore(
    useShallow((store) => {
      // Ids joined into one string per key, so the shallow compare holds.
      const ids: Record<string, string> = {};
      if (keys.length === 0) return ids;
      for (const field of Object.values(store.fieldDefinitions)) {
        if (field.categoryId === entry.categoryId && keys.includes(field.key)) {
          ids[field.key] = ids[field.key]
            ? `${ids[field.key]} ${field.id}`
            : field.id;
        }
      }
      return ids;
    }),
  );
  return useWorldEntriesStore(
    useShallow((store) => {
      const values = store.fieldValueState.valuesByEntry[entry.id];
      const texts: Record<string, string> = {};
      for (const [key, ids] of Object.entries(fieldIds)) {
        const value = ids
          .split(" ")
          .map((id) => values?.[id]?.value)
          .find((v) => v);
        const text = Array.isArray(value) ? value[0] : value;
        if (typeof text === "string") texts[key] = text;
      }
      return texts;
    }),
  );
}
