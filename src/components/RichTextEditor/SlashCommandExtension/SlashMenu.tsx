import type { SuggestionProps } from "@tiptap/suggestion";
import type { TFunction } from "i18next";
import { forwardRef, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { List, ListSubheader } from "ui/components/List";
import { Text } from "ui/components/Text";
import { Box } from "ui/primitives";

import {
  type SuggestionListRef,
  type SuggestionListState,
  SuggestionListbox,
  useSuggestionListbox,
} from "../suggestionMenu";
import { SlashMenuOption } from "./SlashMenuOption";
import type { SlashOption, SlashSection } from "./getSlashSections";

export type SlashMenuProps = SuggestionProps<SlashSection, SlashOption> &
  SuggestionListState;

function getHeading(section: SlashSection, t: TFunction): string {
  const [first] = section.options;
  if (first.kind === "choice") {
    return t("notes.slash.roll-as", "Roll as {{name}}", {
      name: first.choice.characterName,
    });
  }
  return first.kind === "move"
    ? t("notes.slash.moves", "Moves")
    : t("notes.slash.oracles", "Oracles");
}

function getMessage(sections: SlashSection[], t: TFunction): string {
  const count = sections.reduce(
    (sum, { options, more }) => sum + options.length + more,
    0,
  );
  const first = sections[0]?.options[0];
  if (first?.kind === "choice") {
    return t("notes.slash.choice-count", "{{count}} ways to roll {{move}}", {
      count,
      move: first.move.name,
      defaultValue_one: "1 way to roll {{move}}",
    });
  }
  return t("notes.slash.result-count", "{{count}} moves and oracles", {
    count,
    defaultValue_one: "1 move or oracle",
  });
}

/**
 * The menu under a slash command: moves and oracles under headings of their
 * own, then the ways to roll the move that was picked.
 */
const SlashMenu = forwardRef<SuggestionListRef, SlashMenuProps>(
  (props, ref) => {
    const { items: sections, command, dismissed = false, editor } = props;
    const { t } = useTranslation();
    const options = useMemo(
      () => sections.flatMap((section) => section.options),
      [sections],
    );
    const { open, listboxId, getOptionProps } = useSuggestionListbox({
      ref,
      editor,
      options,
      dismissed,
      message: getMessage(sections, t),
      onSelect: (index) => command(options[index]),
    });

    if (!open) return null;

    let index = 0;
    return (
      <SuggestionListbox
        id={listboxId}
        label={t("notes.slash.label", "Moves and oracles to roll")}
      >
        {sections.map((section, sectionIndex) => {
          const headingId = `${listboxId}-section-${sectionIndex}`;
          return (
            <List
              key={sectionIndex}
              dense
              role="group"
              aria-labelledby={headingId}
            >
              <ListSubheader
                id={headingId}
                role="presentation"
                divided={sectionIndex > 0}
              >
                {getHeading(section, t)}
              </ListSubheader>
              {section.options.map((option) => (
                <SlashMenuOption
                  key={index}
                  option={option}
                  {...getOptionProps(index++)}
                />
              ))}
              {section.more > 0 && (
                <Box as="li" role="presentation" paddingInline="3">
                  <Text variant="caption" color="muted">
                    {t(
                      "notes.slash.more",
                      "{{count}} more. Keep typing to narrow them down.",
                      { count: section.more },
                    )}
                  </Text>
                </Box>
              )}
            </List>
          );
        })}
      </SuggestionListbox>
    );
  },
);

SlashMenu.displayName = "SlashMenu";

export default SlashMenu;
