import { ReactNode } from "react";

import { ActionToolbar } from "ui/layout/ActionToolbar";
import { Box, Flex } from "ui/primitives";

import { NoteBreadcrumbs } from "./NoteBreadcrumbs";
import { NOTES_PANE_INSET } from "./notesPaneInset";
import { useNotesScrolled } from "./notesScrolled";

export interface NoteToolbarProps {
  /** Names the strip of actions, such as "Folder actions". */
  label: string;
  // Draws no rule under the strip, for a toolbar that scrolls away with the
  // content rather than staying over it.
  noRule?: boolean;
  /** At the end of the breadcrumbs' row, such as a phone's actions menu. */
  end?: ReactNode;
  children?: ReactNode;
}

// Breadcrumbs over a strip of the open item's actions, the same chrome on
// every Notes tab. Where it stays put while the content under it scrolls, it
// draws a rule along its bottom once that content has scrolled.
export function NoteToolbar(props: NoteToolbarProps) {
  const { label, noRule, end, children } = props;
  const showRule = useNotesScrolled() && !noRule;

  return (
    <Box
      flex="none"
      paddingInline={NOTES_PANE_INSET}
      paddingBlockStart="3"
      paddingBlockEnd="2"
      borderBottom="1px solid transparent"
      transition="border-color token(durations.fast) linear"
      data-show-rule={showRule || undefined}
      css={{ "&[data-show-rule]": { borderColor: "border.default" } }}
    >
      <ActionToolbar
        label={label}
        breadcrumbs={
          end ? (
            <Flex alignItems="center" gap="2">
              <Box flex="1 1 auto" minWidth="0">
                <NoteBreadcrumbs />
              </Box>
              <Box flex="none">{end}</Box>
            </Flex>
          ) : (
            <NoteBreadcrumbs />
          )
        }
      >
        {children}
      </ActionToolbar>
    </Box>
  );
}
