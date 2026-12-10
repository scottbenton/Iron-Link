import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { IWorldCategory } from "services/worldCategories.service";

export type WorldEntryLayout = "grid" | "list";

export type WorldEntryCard = "details" | "guideOnly";

export const worldEntryLayoutLocalStorageKey = "iron-link-world-entry-layouts";

// How this device shows each category's entries, which branches of a
// nesting category's list are open, and which of an entry page's cards are
// closed. Layouts and branches are keyed by category id, so Locations can be
// a tree while NPCs stay a grid. A closed card stays closed on every entry,
// so someone who keeps Details shut closes it once.
export const useWorldEntryLayoutStore = create<{
  layouts: Record<string, WorldEntryLayout>;
  expanded: Record<string, string[]>;
  closedCards: Partial<Record<WorldEntryCard, boolean>>;
  setLayout: (categoryId: string, layout: WorldEntryLayout) => void;
  setExpanded: (categoryId: string, entryId: string, open: boolean) => void;
  setCardOpen: (card: WorldEntryCard, open: boolean) => void;
}>()(
  persist(
    (set) => ({
      layouts: {},
      expanded: {},
      closedCards: {},
      setLayout: (categoryId, layout) =>
        set((state) => ({
          layouts: { ...state.layouts, [categoryId]: layout },
        })),
      setExpanded: (categoryId, entryId, open) =>
        set((state) => {
          const current = state.expanded[categoryId] ?? [];
          if (current.includes(entryId) === open) return state;
          return {
            expanded: {
              ...state.expanded,
              [categoryId]: open
                ? [...current, entryId]
                : current.filter((id) => id !== entryId),
            },
          };
        }),
      setCardOpen: (card, open) =>
        set((state) => ({
          closedCards: { ...state.closedCards, [card]: !open },
        })),
    }),
    {
      name: worldEntryLayoutLocalStorageKey,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

// A category that nests entries opens as a list (its tree) until this device
// picks otherwise; the rest open as a grid of cards.
export function getDefaultWorldEntryLayout(
  category: Pick<IWorldCategory, "supportsHierarchy">,
): WorldEntryLayout {
  return category.supportsHierarchy ? "list" : "grid";
}

export function useWorldEntryLayout(
  category: Pick<IWorldCategory, "id" | "supportsHierarchy">,
): WorldEntryLayout {
  const stored = useWorldEntryLayoutStore(
    (state) => state.layouts[category.id],
  );
  return stored ?? getDefaultWorldEntryLayout(category);
}

// Whether one of an entry page's cards is open on this device, and the
// setter for it. Cards start open.
export function useWorldEntryCardOpen(card: WorldEntryCard) {
  const open = useWorldEntryLayoutStore((state) => !state.closedCards[card]);
  const setCardOpen = useWorldEntryLayoutStore((state) => state.setCardOpen);
  return [open, (next: boolean) => setCardOpen(card, next)] as const;
}
