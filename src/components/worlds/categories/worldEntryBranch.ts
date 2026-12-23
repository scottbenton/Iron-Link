import { IWorldEntry } from "services/worldEntries.service";

/**
 * The entries inside an entry, leaving out any on `path` (the entry and its
 * ancestors), so a loop in existing bad data never repeats a branch.
 */
export function getWorldEntryBranch(
  tree: Record<string, IWorldEntry[]>,
  entryId: string,
  path: string[],
): IWorldEntry[] {
  return (tree[entryId] ?? []).filter((child) => !path.includes(child.id));
}

/** Whether any of these entries opens to show entries inside it. */
export function hasWorldEntryBranches(
  tree: Record<string, IWorldEntry[]>,
  entries: IWorldEntry[],
  ancestorIds: string[],
): boolean {
  return entries.some((entry) => {
    const path = [...ancestorIds, entry.id];
    return getWorldEntryBranch(tree, entry.id, path).length > 0;
  });
}
