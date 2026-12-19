import { createContext } from "react";

import type { GetSortableName } from "./getSortableAccessibility";

export interface SortableListContextValue {
  ids: string[];
  getName: GetSortableName;
  orientation: "vertical" | "horizontal";
  /** Moves an item to `toIndex` and announces where it landed. */
  move: (id: string, toIndex: number) => void;
  /** Tells the list which element is an item's, so a drag can stay inside it. */
  registerNode: (id: string, node: HTMLElement | null) => void;
}

export const SortableListContext =
  createContext<SortableListContextValue | null>(null);
