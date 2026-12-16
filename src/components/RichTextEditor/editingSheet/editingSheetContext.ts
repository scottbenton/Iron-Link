import { createContext, useContext, useEffect } from "react";

export interface EditingSheetContextValue {
  /** Opens the sheet around the editor while true. */
  setEditing: (editing: boolean) => void;
  /**
   * Counts the times the open sheet has settled into the visible area, so a
   * caret can be brought back into view each time.
   */
  settled: number;
}

// Given by a NotesEditingSheet to the phone toolbar inside it. Outside one,
// editing opens nothing.
export const EditingSheetContext = createContext<EditingSheetContextValue>({
  setEditing: () => {},
  settled: 0,
});

// Opens the sheet around the caller while `editing`, and closes it once the
// caller unmounts. Returns the count of times the sheet has settled.
export function useEditingSheet(editing: boolean): number {
  const { setEditing, settled } = useContext(EditingSheetContext);
  useEffect(() => {
    setEditing(editing);
  }, [setEditing, editing]);
  useEffect(() => () => setEditing(false), [setEditing]);
  return settled;
}
