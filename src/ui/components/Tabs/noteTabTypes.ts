import type { ReactNode } from "react";

export interface NoteTab {
  /** The tab's value, matched by a `NoteTabPanel`. */
  id: string;
  /** The note's name. Also names its close button. */
  label: string;
  /** An icon before the name, such as a folder or a world. */
  icon?: ReactNode;
  /**
   * Keeps the tab open: it has no close button, sits before the notes
   * (outside their scrolling strip, so it stays in view) and Delete and a
   * middle click leave it alone. For the game log.
   */
  pinned?: boolean;
  /** New items since it was last open, drawn as a count after the name. */
  unread?: number;
}
