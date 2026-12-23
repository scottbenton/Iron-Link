import { useTranslation } from "react-i18next";

import { useWorldEntriesStore } from "stores/worldEntries.store";

// The "3 entries" line under a category's folder card: how many entries in
// it this person can see. Undefined while entries load, so the card never
// shows a count that is about to change.
export function useCategoryEntryCountLabel() {
  const { t } = useTranslation();
  const loading = useWorldEntriesStore((store) => store.entryState.loading);
  const counts = useWorldEntriesStore((store) => {
    const counts: Record<string, number> = {};
    Object.values(store.entryState.entries).forEach((entry) => {
      counts[entry.categoryId] = (counts[entry.categoryId] ?? 0) + 1;
    });
    return counts;
  });
  return (categoryId: string): string | undefined =>
    loading
      ? undefined
      : t("worlds.categories.entry-count", "{{count}} entries", {
          count: counts[categoryId] ?? 0,
          defaultValue_one: "{{count}} entry",
        });
}
