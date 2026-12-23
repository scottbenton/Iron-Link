import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogDescription,
  DialogHeader,
} from "ui/components/Dialog";
import { TreeView, TreeViewItem } from "ui/components/TreeView";
import { Stack } from "ui/primitives";

import { useWorldEntriesStore } from "stores/worldEntries.store";

import {
  getWorldEntryTree,
  isValidWorldEntryParent,
} from "lib/worldEntryParents";

import { IWorldEntry } from "services/worldEntries.service";

const TOP_LEVEL = "top-level";

// Chooses where an entry sits in its category, like moving a note between
// folders. The category's entries show as a tree; the entry itself and
// anything inside it cannot be chosen. The database checks the move again,
// and a refused move raises its own error and leaves the dialog open.
export function WorldEntryMoveDialog(props: {
  entry: IWorldEntry;
  categoryName: string;
  onClose: () => void;
}) {
  const { entry, categoryName, onClose } = props;
  const { t } = useTranslation();
  const entries = useWorldEntriesStore((store) => store.entryState.entries);
  const setEntryParent = useWorldEntriesStore((store) => store.setEntryParent);
  const [selected, setSelected] = useState<string>(
    entry.parentEntryId ?? TOP_LEVEL,
  );
  const [saving, setSaving] = useState(false);

  const { roots, children } = getWorldEntryTree(entries, entry.categoryId);
  const expandedItems = Object.values(entries)
    .filter((candidate) => candidate.categoryId === entry.categoryId)
    .map((candidate) => candidate.id);

  const parentId = selected === TOP_LEVEL ? null : selected;
  const unchanged = parentId === (entry.parentEntryId ?? null);

  const toItem = (
    candidate: IWorldEntry,
    seen: Set<string>,
  ): TreeViewItem | null => {
    // Existing bad data may already hold a loop; draw each entry once.
    if (seen.has(candidate.id)) return null;
    seen.add(candidate.id);
    const childItems = (children[candidate.id] ?? [])
      .map((child) => toItem(child, seen))
      .filter((item): item is TreeViewItem => item !== null);
    return {
      id: candidate.id,
      label: candidate.name,
      disabled: !isValidWorldEntryParent(entries, entry.id, candidate.id),
      children: childItems.length ? childItems : undefined,
    };
  };
  const seen = new Set<string>();
  const items: TreeViewItem[] = [
    {
      id: TOP_LEVEL,
      label: t("worlds.entries.move-top-level", "Top of {{category}}", {
        category: categoryName,
      }),
    },
    ...roots
      .map((root) => toItem(root, seen))
      .filter((item): item is TreeViewItem => item !== null),
  ];

  const handleSave = async () => {
    if (saving || unchanged) return;
    setSaving(true);
    try {
      await setEntryParent(entry.id, parentId);
      onClose();
    } catch {
      // The refusal is reported by its own error message.
      setSaving(false);
    }
  };

  return (
    <Dialog open size="xs" onClose={onClose} onSubmit={handleSave}>
      <DialogHeader
        title={t("worlds.entries.move-title", "Move {{name}}", {
          name: entry.name,
        })}
      />
      <DialogBody>
        <Stack gap="3">
          <DialogDescription>
            {t(
              "worlds.entries.move-description",
              "Choose where {{name}} sits in {{category}}.",
              { name: entry.name, category: categoryName },
            )}
          </DialogDescription>
          <TreeView
            aria-label={t("worlds.entries.move-destinations", "Destinations")}
            items={items}
            defaultExpandedIds={expandedItems}
            selectedId={selected}
            onSelectedChange={setSelected}
            disabled={saving}
          />
        </Stack>
      </DialogBody>
      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          variant="primary"
          type="submit"
          loading={saving}
          disabled={unchanged}
        >
          {t("worlds.entries.move", "Move")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
