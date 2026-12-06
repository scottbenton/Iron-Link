import { IconDefinition } from "types/Icon.type";

import { useWorldSettingKey } from "stores/world.store";
import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import { getLocationTypeIcon } from "lib/worldMap/locationTypeIcons";

import { IWorldEntry } from "services/worldEntries.service";

// The icon an entry shows when it has none of its own: one for its Location
// Type, else its category's icon. The entry's icon and its icon picker both
// read this, so the picker opens on the icon the entry is showing.
export function useWorldEntryInheritedIcon(
  entry: Pick<IWorldEntry, "id" | "worldId" | "categoryId">,
): IconDefinition | null {
  const categoryIcon = useWorldCategoriesStore(
    (store) => store.categories[entry.categoryId]?.icon ?? null,
  );
  const locationType = useWorldEntryLocationType(entry);
  const settingKey = useWorldSettingKey(entry.worldId);
  return getLocationTypeIcon(locationType, settingKey) ?? categoryIcon;
}

// The entry's Location Type, if its category has one. Map pins and the new
// place menu show the type's icon, so the entry shows it everywhere.
function useWorldEntryLocationType(
  entry: Pick<IWorldEntry, "id" | "categoryId">,
): string | undefined {
  const typeFieldIds = useWorldCategoriesStore((store) =>
    Object.values(store.fieldDefinitions)
      .filter(
        (field) =>
          field.categoryId === entry.categoryId && field.key === "locationType",
      )
      .map((field) => field.id)
      .join(" "),
  );
  return useWorldEntriesStore((store) => {
    if (!typeFieldIds) return undefined;
    const values = store.fieldValueState.valuesByEntry[entry.id];
    const value = typeFieldIds
      .split(" ")
      .map((id) => values?.[id]?.value)
      .find((found) => found);
    const type = Array.isArray(value) ? value[0] : value;
    return typeof type === "string" ? type : undefined;
  });
}
