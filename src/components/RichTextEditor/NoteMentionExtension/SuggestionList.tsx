import type { MentionNodeAttrs } from "@tiptap/extension-mention";
import type { SuggestionProps } from "@tiptap/suggestion";
import { forwardRef } from "react";
import { useTranslation } from "react-i18next";

import { List, ListItemButton, ListSubheader } from "ui/components/List";

import {
  type SuggestionListRef,
  type SuggestionListState,
  SuggestionListbox,
  useSuggestionListbox,
} from "../suggestionMenu";
import type { MentionKind, MentionSuggestion } from "./otherNoteOptions";

export type SuggestionListProps = SuggestionProps<MentionSuggestion> &
  SuggestionListState;

interface SuggestionGroup {
  name: string;
  items: { item: MentionSuggestion; index: number }[];
}

// Runs of suggestions under one heading, keeping each one's place in the list.
function groupSuggestions(items: MentionSuggestion[]): SuggestionGroup[] {
  const groups: SuggestionGroup[] = [];
  items.forEach((item, index) => {
    const last = groups[groups.length - 1];
    if (last && last.name === item.group) {
      last.items.push({ item, index });
    } else {
      groups.push({ name: item.group, items: [{ item, index }] });
    }
  });
  return groups;
}

// The notes and world entries a mention can link to, under their headings.
const SuggestionList = forwardRef<SuggestionListRef, SuggestionListProps>(
  (props, ref) => {
    const { items, dismissed = false, editor } = props;
    const { t } = useTranslation();

    const selectItem = (index: number) => {
      const suggestion = items[index];

      // Set all of the attributes of our Mention node based on the suggestion
      // data. The fields of `suggestion` will depend on whatever data you
      // return from your `items` function in your "suggestion" options handler.
      // Our suggestion handler returns `MentionSuggestion`s (which we've
      // indicated via SuggestionProps<MentionSuggestion>). We are passing an
      // object of the `MentionNodeAttrs` shape when calling `command` (utilized
      // by the Mention extension to create a Mention Node).
      // A world entry's name is never stored in the note: it is read live, so
      // a rename shows everywhere and a hidden entry never reveals its name.
      const mentionItem: MentionNodeAttrs & { kind: MentionKind } = {
        id: suggestion.id,
        label:
          suggestion.kind === "worldEntry" ? null : suggestion.mentionLabel,
        kind: suggestion.kind,
      };
      props.command(mentionItem);
    };

    const { open, listboxId, getOptionProps } = useSuggestionListbox({
      ref,
      editor,
      options: items,
      dismissed,
      message: items.length
        ? t("notes.mention.suggestion-count", "{{count}} suggestions", {
            count: items.length,
            defaultValue_one: "1 suggestion",
          })
        : t("notes.mention.no-matches", "No matches"),
      onSelect: selectItem,
    });

    if (!open) return null;

    return (
      <SuggestionListbox
        id={listboxId}
        label={t("notes.mention.suggestions", "Mention suggestions")}
      >
        {groupSuggestions(items).map((group, groupIndex) => {
          const headingId = `${listboxId}-group-${groupIndex}`;
          return (
            <List
              key={`${groupIndex}:${group.name}`}
              dense
              role="group"
              aria-labelledby={headingId}
            >
              <ListSubheader
                id={headingId}
                role="presentation"
                divided={groupIndex > 0}
              >
                {group.name}
              </ListSubheader>
              {group.items.map(({ item, index }) => (
                <ListItemButton
                  key={`${item.kind}:${item.id}`}
                  render={<li />}
                  {...getOptionProps(index)}
                >
                  {item.mentionLabel}
                </ListItemButton>
              ))}
            </List>
          );
        })}
      </SuggestionListbox>
    );
  },
);

SuggestionList.displayName = "SuggestionList";

export default SuggestionList;
