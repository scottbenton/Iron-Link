import type { MentionOptions } from "@tiptap/extension-mention";

import { useNotesStore } from "stores/notes.store";
import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import { i18n } from "i18n/config";

import { createSuggestionPopup } from "../suggestionMenu";
import SuggestionList from "./SuggestionList";
import { findWorldEntryMentionCandidates } from "./worldEntryMentions";

export type MentionKind = "note" | "worldEntry";

export type MentionSuggestion = {
  id: string;
  mentionLabel: string;
  kind: MentionKind;
  // The heading the suggestion is listed under: its category, or Notes.
  group: string;
};

function getMentionableWorldEntries(query: string): MentionSuggestion[] {
  const { categories, worldId: categoriesWorldId } =
    useWorldCategoriesStore.getState();
  const { entries } = useWorldEntriesStore.getState().entryState;
  // The entry and configuration stores hold one world at a time; offer its
  // entries only once both hold the same one.
  return findWorldEntryMentionCandidates(entries, categories, query)
    .filter(({ entry }) => entry.worldId === categoriesWorldId)
    .map(({ entry, category }) => ({
      id: entry.id,
      mentionLabel: entry.name,
      kind: "worldEntry",
      group: category.name,
    }));
}

export const mentionSuggestionOptions: MentionOptions["suggestion"] = {
  // World entries first, grouped by category, then notes. Entries come from
  // the world loaded beside these notes: the game's linked world, or the
  // world being viewed.
  items: ({ query }): MentionSuggestion[] => {
    const noteStore = useNotesStore.getState();
    const openItem = noteStore.openTabId
      ? noteStore.noteTabItems[noteStore.openTabId]
      : null;

    const entries = getMentionableWorldEntries(query);

    const notes: MentionSuggestion[] = Object.entries(noteStore.noteState.notes)
      .map(([noteId, note]) => ({
        mentionLabel: note.title,
        id: noteId,
        kind: "note" as const,
        group: i18n.t("notes.mention-group-notes", "Notes"),
      }))
      .filter(
        (item) =>
          !(openItem?.type === "note" && openItem.itemId === item.id) &&
          item.mentionLabel.toLowerCase().startsWith(query.toLowerCase()),
      )
      .slice(0, 5);

    return [...entries, ...notes];
  },

  render: createSuggestionPopup(SuggestionList),
};
