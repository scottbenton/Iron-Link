import type { MentionOptions } from "@tiptap/extension-mention";
import { ReactRenderer } from "@tiptap/react";
import tippy, { type Instance as TippyInstance } from "tippy.js";

import { useNotesStore } from "stores/notes.store";
import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import { i18n } from "i18n/config";

import SuggestionList, { type SuggestionListRef } from "./SuggestionList";
import { setMentionComboboxAttributes } from "./mentionCombobox";
import { findWorldEntryMentionCandidates } from "./worldEntryMentions";

export type MentionKind = "note" | "worldEntry";

export type MentionSuggestion = {
  id: string;
  mentionLabel: string;
  kind: MentionKind;
  // The heading the suggestion is listed under: its category, or Notes.
  group: string;
};

/**
 * Workaround for the current typing incompatibility between Tippy.js and Tiptap
 * Suggestion utility.
 *
 * @see https://github.com/ueberdosis/tiptap/issues/2795#issuecomment-1160623792
 *
 * Adopted from
 * https://github.com/Doist/typist/blob/a1726a6be089e3e1452def641dfcfc622ac3e942/stories/typist-editor/constants/suggestions.ts#L169-L186
 */
const DOM_RECT_FALLBACK: DOMRect = {
  bottom: 0,
  height: 0,
  left: 0,
  right: 0,
  top: 0,
  width: 0,
  x: 0,
  y: 0,
  toJSON() {
    return {};
  },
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

  render: () => {
    let component: ReactRenderer<SuggestionListRef> | undefined;
    let popup: TippyInstance | undefined;
    // The query Escape closed the list at. Until the query changes, the list
    // stays closed and arrows and Enter reach the editor.
    let dismissedQuery: string | null = null;
    let query = "";

    return {
      onStart: (props) => {
        dismissedQuery = null;
        query = props.query;
        component = new ReactRenderer(SuggestionList, {
          props,
          editor: props.editor,
        });

        popup = tippy("body", {
          getReferenceClientRect: () =>
            props.clientRect?.() ?? DOM_RECT_FALLBACK,
          appendTo: () => document.body,
          content: component.element,
          showOnCreate: true,
          interactive: true,
          trigger: "manual",
          placement: "bottom-start",
        })[0];
      },

      onUpdate(props) {
        query = props.query;
        const dismissed =
          dismissedQuery !== null && props.query === dismissedQuery;
        if (!dismissed && dismissedQuery !== null) {
          dismissedQuery = null;
          popup?.show();
        }
        component?.updateProps({ ...props, dismissed });

        popup?.setProps({
          getReferenceClientRect: () =>
            props.clientRect?.() ?? DOM_RECT_FALLBACK,
        });
      },

      onKeyDown(props) {
        if (props.event.key === "Escape") {
          // A second Escape is the editor's.
          if (dismissedQuery !== null) return false;
          dismissedQuery = query;
          popup?.hide();
          component?.updateProps({ dismissed: true });
          return true;
        }

        if (!component?.ref) {
          return false;
        }

        return component.ref.onKeyDown(props);
      },

      onExit(props) {
        popup?.destroy();
        component?.destroy();
        setMentionComboboxAttributes(props.editor.view.dom, null);

        // Remove references to the old popup and component upon destruction/exit.
        // (This should prevent redundant calls to `popup.destroy()`, which Tippy
        // warns in the console is a sign of a memory leak, as the `suggestion`
        // plugin seems to call `onExit` both when a suggestion menu is closed after
        // a user chooses an option, *and* when the editor itself is destroyed.)
        popup = undefined;
        component = undefined;
        dismissedQuery = null;
      },
    };
  },
};
