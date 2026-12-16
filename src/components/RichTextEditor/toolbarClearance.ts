import { createContext, useContext, useEffect } from "react";

// How many pixels a phone toolbar keeps the caret clear of: `top`, under a
// toolbar pinned to the top of the note's scroller, and `bottom`, the part
// of the page a keyboard covers at the bottom of the window.
export interface ToolbarClearance {
  top: number;
  bottom: number;
}

export const NO_TOOLBAR_CLEARANCE: ToolbarClearance = { top: 0, bottom: 0 };

// Given by the editor to its toolbar, so the editor keeps its caret and its
// last line clear of what the toolbar reports.
export const ToolbarClearanceContext = createContext<
  (clearance: ToolbarClearance) => void
>(() => {});

// Reports a clearance to the editor whose toolbar this is, and none once the
// caller unmounts.
export function useReportToolbarClearance(top: number, bottom: number) {
  const setClearance = useContext(ToolbarClearanceContext);
  useEffect(() => {
    setClearance({ top, bottom });
  }, [setClearance, top, bottom]);
  useEffect(() => () => setClearance(NO_TOOLBAR_CLEARANCE), [setClearance]);
}
