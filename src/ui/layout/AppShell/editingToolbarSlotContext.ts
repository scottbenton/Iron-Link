import { createContext } from "react";

/**
 * Where the AppShell takes a pinned EditingToolbar: above everything that
 * scrolls in it. Null outside a shell.
 */
export const EditingToolbarSlotContext = createContext<HTMLElement | null>(
  null,
);
