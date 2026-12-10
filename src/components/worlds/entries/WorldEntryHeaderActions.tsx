import { useWorldIsGuided } from "stores/world.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import { IWorldCategory } from "services/worldCategories.service";
import { IWorldEntry } from "services/worldEntries.service";

import type { WorldNavigation } from "../worldNavigation";
import { WorldEntryActions } from "./WorldEntryActions";

const NONE = {
  canEdit: false,
  canDelete: false,
  canChangePermissions: false,
};

export interface WorldEntryHeaderActionsProps {
  entry: IWorldEntry;
  category: IWorldCategory;
  navigation: WorldNavigation;
  onError: (cause: unknown) => void;
}

// The actions at the end of an entry's header, for the people its
// permissions allow: who can see it (Guides in guided worlds), Roll empty
// fields, and More. After a delete, the page goes back to where the entry was
// listed: its parent's Places, or its category.
export function WorldEntryHeaderActions(props: WorldEntryHeaderActionsProps) {
  const { entry, category, navigation, onError } = props;
  const permissions = useWorldEntriesStore(
    (store) => store.entryState.permissions[entry.id] ?? NONE,
  );
  const parentId = useWorldEntriesStore((store) =>
    entry.parentEntryId && store.entryState.entries[entry.parentEntryId]
      ? entry.parentEntryId
      : undefined,
  );
  const guided = useWorldIsGuided();
  const canShare = permissions.canChangePermissions && guided;
  const { canEdit, canDelete } = permissions;
  if (!canShare && !canEdit && !canDelete) return null;

  return (
    <WorldEntryActions
      key={entry.id}
      entry={entry}
      categoryName={category.name}
      canShare={canShare}
      canMove={canEdit && category.supportsHierarchy}
      canEdit={canEdit}
      canDelete={canDelete}
      onDeleted={() =>
        navigation.navigate(
          parentId
            ? {
                type: "entry",
                categoryId: entry.categoryId,
                entryId: parentId,
                section: "places",
              }
            : { type: "category", categoryId: entry.categoryId },
        )
      }
      onError={onError}
    />
  );
}
