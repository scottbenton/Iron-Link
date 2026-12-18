import type { MentionNodeAttrs } from "@tiptap/extension-mention";
import type { SuggestionOptions, SuggestionProps } from "@tiptap/suggestion";
import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";

import { List, ListItemButton, ListSubheader } from "ui/components/List";
import { Surface } from "ui/components/Surface";
import { Box } from "ui/primitives";

import { SEARCH_RESULTS_ANNOUNCE_DELAY_MS } from "hooks/useAnnounceSearchResults";

import { useSetAnnouncement } from "stores/appState.store";

import { setMentionComboboxAttributes } from "./mentionCombobox";
import type { MentionKind, MentionSuggestion } from "./otherNoteOptions";

export type SuggestionListRef = {
  // For convenience using this SuggestionList from within the
  // mentionSuggestionOptions, we'll match the signature of SuggestionOptions's
  // `onKeyDown` returned in its `render` function
  onKeyDown: NonNullable<
    ReturnType<
      NonNullable<SuggestionOptions<MentionSuggestion>["render"]>
    >["onKeyDown"]
  >;
};

export type SuggestionListProps = SuggestionProps<MentionSuggestion> & {
  // Escape closed the list for the current query: it draws nothing and
  // leaves every key to the editor.
  dismissed?: boolean;
};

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

// The suggestions as a listbox the editor controls: focus stays in the text,
// which points at the highlighted option with aria-activedescendant.
const SuggestionList = forwardRef<SuggestionListRef, SuggestionListProps>(
  (props, ref) => {
    const { items, dismissed = false, editor } = props;
    const { t } = useTranslation();
    const announce = useSetAnnouncement();
    const [selectedIndex, setSelectedIndex] = useState(0);
    const listboxId = useId();
    const optionId = (index: number) => `${listboxId}-option-${index}`;
    const open = !dismissed && items.length > 0;

    const selectItem = (index: number) => {
      if (index >= items.length) {
        // Make sure we actually have enough items to select the given index. For
        // instance, if a user presses "Enter" when there are no options, the index will
        // be 0 but there won't be any items, so just ignore the callback here
        return;
      }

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

    useEffect(() => {
      setSelectedIndex(0);
    }, [items]);

    // The menu scrolls past its height cap; keep the arrowed-to row in view.
    const itemRefs = useRef<(HTMLElement | null)[]>([]);
    useEffect(() => {
      itemRefs.current[selectedIndex]?.scrollIntoView({ block: "nearest" });
    }, [selectedIndex]);

    // The editor is the combobox while the list shows, set in the same
    // commit that shows the list.
    const dom = editor?.view?.dom;
    useLayoutEffect(() => {
      if (!dom) return;
      setMentionComboboxAttributes(
        dom,
        open
          ? {
              listboxId,
              activeId: `${listboxId}-option-${Math.min(selectedIndex, items.length - 1)}`,
            }
          : null,
      );
    }, [dom, open, listboxId, selectedIndex, items.length]);
    useEffect(() => {
      if (!dom) return;
      return () => setMentionComboboxAttributes(dom, null);
    }, [dom]);

    // How many there are, once typing settles.
    const message = items.length
      ? t("notes.mention.suggestion-count", "{{count}} suggestions", {
          count: items.length,
          defaultValue_one: "1 suggestion",
        })
      : t("notes.mention.no-matches", "No matches");
    useEffect(() => {
      if (dismissed) return;
      const timeout = setTimeout(
        () => announce(message),
        SEARCH_RESULTS_ANNOUNCE_DELAY_MS,
      );
      return () => clearTimeout(timeout);
    }, [announce, message, items, dismissed]);

    useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }) => {
        if (dismissed) return false;

        if (event.key === "ArrowUp") {
          setSelectedIndex((selectedIndex + items.length - 1) % items.length);
          return true;
        }

        if (event.key === "ArrowDown") {
          setSelectedIndex((selectedIndex + 1) % items.length);
          return true;
        }

        if (event.key === "Enter") {
          selectItem(selectedIndex);
          return true;
        }

        return false;
      },
    }));

    if (!open) return null;

    return (
      <Surface
        tone="flat"
        radius="md"
        css={{
          borderColor: "border.control",
          boxShadow: "popover",
          maxHeight: "320px",
          // Leaves the line being written, and the bar over it, in view.
          _textEditing: { maxHeight: "calc(var(--text-editing-height) * 0.4)" },
          overflowY: "auto",
          // In case there are contiguous stretches of long text that can't wrap:
          overflowX: "hidden",
        }}
      >
        <Box
          role="listbox"
          id={listboxId}
          aria-label={t("notes.mention.suggestions", "Mention suggestions")}
          paddingBlock="1"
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
                    ref={(element) => {
                      itemRefs.current[index] = element;
                    }}
                    render={<li />}
                    role="option"
                    id={optionId(index)}
                    aria-selected={index === selectedIndex}
                    selected={index === selectedIndex}
                    // Focus stays in the editor, which owns the caret.
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => selectItem(index)}
                  >
                    {item.mentionLabel}
                  </ListItemButton>
                ))}
              </List>
            );
          })}
        </Box>
      </Surface>
    );
  },
);

SuggestionList.displayName = "SuggestionList";

export default SuggestionList;
