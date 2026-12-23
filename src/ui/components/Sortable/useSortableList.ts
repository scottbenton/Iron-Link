import { useContext } from "react";

import { SortableListContext } from "./sortableListContext";

/** The enclosing SortableList's order and its move action. */
export function useSortableList() {
  const value = useContext(SortableListContext);
  if (!value) {
    throw new Error("useSortableList must be used inside a SortableList");
  }
  return value;
}
