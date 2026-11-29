import { PropsWithChildren, ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { useHeadingComponent } from "components/HeadingLevel";

import { VisuallyHidden } from "ui/components/VisuallyHidden";
import { ActionToolbar } from "ui/layout/ActionToolbar";
import { Box, Flex, HStack } from "ui/primitives";

import { NOTES_PANE_INSET } from "pages/games/characterSheet/components/NotesSection/Layout/notesPaneInset";

import { useWorldViewHeaderAction } from "./useWorldViewHeaderAction";

// "page" is the standalone /worlds route; "embedded" is a Notes tab. Both look
// the same (the breadcrumbs name the destination over the strip of actions);
// a Notes tab's headings sit under the game's h1 and the Notes column's h2,
// so the layout sets where the heading levels start.
export type WorldLayout = "page" | "embedded";

export interface WorldViewActions {
  // Names the strip, such as "Category actions".
  label?: string;
  // Contextual actions for the current destination (settings, delete, ...).
  start?: ReactNode;
  // Primary actions, right aligned (add category, search, ...).
  end?: ReactNode;
  // In a Notes tab, wrap the actions onto a second row when they don't fit,
  // rather than scrolling them sideways.
  wrap?: boolean;
}

export interface WorldViewLayoutProps extends PropsWithChildren {
  breadcrumbs: ReactNode;
  // Omitted when the destination renders its own header (an entry's name is
  // edited in place on both surfaces).
  title?: ReactNode;
  actions?: WorldViewActions;
}

export function WorldViewLayout(props: WorldViewLayoutProps) {
  const { breadcrumbs, title, actions, children } = props;
  const { t } = useTranslation();
  const hasActions = !!(actions?.start || actions?.end);
  const TitleComponent = useHeadingComponent(1);
  const headerAction = useWorldViewHeaderAction();

  return (
    <Flex direction="column" flexGrow="1" minHeight="0">
      <Box
        flex="none"
        paddingInline={NOTES_PANE_INSET}
        paddingBlockStart="3"
        paddingBlockEnd={hasActions ? "1" : "3"}
        borderBottomWidth={hasActions ? undefined : "1px"}
        borderColor="border.default"
      >
        {headerAction ? (
          <HStack gap="2" alignItems="flex-start">
            <Box flexGrow="1" minWidth="0">
              {breadcrumbs}
            </Box>
            {/* Overhangs the row rather than making it taller, so the
                breadcrumbs sit where they do without it. */}
            <Flex flex="none" height="6" alignItems="center">
              {headerAction}
            </Flex>
          </HStack>
        ) : (
          breadcrumbs
        )}
        {/* The breadcrumbs name the destination on screen; its heading
            is for screen readers. */}
        {title && (
          <VisuallyHidden>
            <TitleComponent>{title}</TitleComponent>
          </VisuallyHidden>
        )}
      </Box>
      {/* One full width scroller, so the scrollbar sits at the column's
          edge. The breadcrumbs stay put; the actions scroll away with the
          page, and an entry's Notes bar pins on its own. */}
      <Flex direction="column" flexGrow="1" minHeight="0" overflow="auto">
        {hasActions && (
          <Box flex="none" paddingInline={NOTES_PANE_INSET} paddingBlockEnd="2">
            <Box
              paddingBlockEnd="2"
              borderBottomWidth="1px"
              borderColor="border.default"
            >
              <ActionToolbar
                label={
                  actions?.label ?? t("worlds.view.actions", "World actions")
                }
                wrap={actions?.wrap}
              >
                {actions?.start}
                {actions?.end && (
                  // Pushed right with a margin rather than grown, so when
                  // the start actions already end in a spacer (an entry's
                  // More menu) the two sit together with a normal gap.
                  <HStack marginInlineStart="auto" gap="0.5">
                    {actions.end}
                  </HStack>
                )}
              </ActionToolbar>
            </Box>
          </Box>
        )}
        {/* A flex column down to the content, so Notes can take the rest
            of the page. */}
        <Flex
          direction="column"
          flex="1 0 auto"
          paddingBlock="3"
          paddingInline={NOTES_PANE_INSET}
        >
          {children}
        </Flex>
      </Flex>
    </Flex>
  );
}
