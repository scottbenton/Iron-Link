import { createContext, useContext } from "react";

// Whether the open tab's content has scrolled under its toolbar, which then
// draws a rule along its bottom edge.
export const NotesScrolledContext = createContext(false);

export function useNotesScrolled() {
  return useContext(NotesScrolledContext);
}
