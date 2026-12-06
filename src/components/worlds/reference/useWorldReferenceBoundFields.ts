import { useMemo } from "react";

import { useWorldFieldEntrySnapshots } from "hooks/useWorldFieldEntrySnapshots";

import { useWorldPermission } from "stores/world.store";
import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import { getWorldFieldSnapshot } from "lib/worldFieldSnapshot";
import {
  type WorldBoundField,
  getCategoryBoundFields,
  getEntryBoundFields,
} from "lib/worldReference";

import { isGuideEquivalent } from "repositories/shared.types";

// The open category's fields that roll oracles, for the Reference sidebar.
// With an entry open, each field's oracle for that entry, resolved as its
// page resolves it; otherwise every oracle each field can roll.
export function useWorldReferenceBoundFields(
  worldId: string,
  categoryId: string | undefined,
  entryId: string | undefined,
): WorldBoundField[] {
  const permission = useWorldPermission();
  const isGuide = !!permission && isGuideEquivalent(permission);
  const fieldDefinitions = useWorldCategoriesStore((store) =>
    store.worldId === worldId ? store.fieldDefinitions : undefined,
  );
  const parentEntryId = useWorldEntriesStore((store) =>
    entryId ? store.entryState.entries[entryId]?.parentEntryId : undefined,
  );
  const snapshots = useWorldFieldEntrySnapshots();

  return useMemo(() => {
    if (!categoryId || !fieldDefinitions) return [];
    const definitions = Object.values(fieldDefinitions);
    if (!entryId) {
      return getCategoryBoundFields(definitions, categoryId, isGuide);
    }
    const snapshot = getWorldFieldSnapshot(entryId, snapshots) ?? {
      entry: { id: entryId, parentId: parentEntryId, values: {} },
      entries: snapshots,
    };
    return getEntryBoundFields(definitions, categoryId, isGuide, snapshot);
  }, [
    categoryId,
    entryId,
    fieldDefinitions,
    isGuide,
    parentEntryId,
    snapshots,
  ]);
}
