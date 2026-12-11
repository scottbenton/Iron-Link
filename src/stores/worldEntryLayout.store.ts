import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { IWorldCategory } from "services/worldCategories.service";

export type WorldEntryLayout = "grid" | "list";

export type WorldEntryCard = "details" | "guideOnly";

export const worldEntryLayoutLocalStorageKey = "iron-link-world-entry-layouts";

// How this device shows each category's entries, which branches of a
// nesting category's list are open, and which of an entry page's cards are
// closed. Layouts and branches are keyed by category id, so Locations can be
// a tree while NPCs stay a grid. Closed cards are keyed by entry id; an entry
// with every card open has no key.
export const useWorldEntryLayoutStore = create<{
  layouts: Record<string, WorldEntryLayout>;
  expanded: Record<string, string[]>;
  closedCards: Record<string, WorldEntryCard[]>;
  setLayout: (categoryId: string, layout: WorldEntryLayout) => void;
  setExpanded: (categoryId: string, entryId: string, open: boolean) => void;
  setCardOpen: (entryId: string, card: WorldEntryCard, open: boolean) => void;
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
      setCardOpen: (entryId, card, open) =>
        set((state) => {
          const current = state.closedCards[entryId] ?? [];
          if (current.includes(card) !== open) return state;
          const closedCards = { ...state.closedCards };
          const next = open
            ? current.filter((closed) => closed !== card)
            : [...current, card];
          if (next.length) closedCards[entryId] = next;
          else delete closedCards[entryId];
          return { closedCards };
        }),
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

// Whether one of an entry's cards is open on this device, and the setter
// for it. Cards start open.
export function useWorldEntryCardOpen(entryId: string, card: WorldEntryCard) {
  const open = useWorldEntryLayoutStore(
    (state) => !state.closedCards[entryId]?.includes(card),
  );
  const setCardOpen = useWorldEntryLayoutStore((state) => state.setCardOpen);
  return [open, (next: boolean) => setCardOpen(entryId, card, next)] as const;
}
