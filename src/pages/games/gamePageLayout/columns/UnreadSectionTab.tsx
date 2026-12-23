import { useTranslation } from "react-i18next";

import { SectionTab } from "ui/components/Tabs";
import { Box } from "ui/primitives";

export interface UnreadSectionTabProps {
  value: string;
  title: string;
  /** Drawn as a count after the name, and read after it as "3 new". */
  unread?: number;
}

/** A section tab that can show a count of new items, as the Game Log's does. */
export function UnreadSectionTab(props: UnreadSectionTabProps) {
  const { value, title, unread } = props;
  const { t } = useTranslation();
  return (
    <SectionTab
      value={value}
      aria-label={
        unread
          ? t("game.column-tabs.unread", "{{name}}, {{count}} new", {
              name: title,
              count: unread,
            })
          : undefined
      }
    >
      {title}
      {unread ? (
        <Box
          as="span"
          aria-hidden
          display="inline-grid"
          placeItems="center"
          minWidth="18px"
          height="18px"
          paddingInline="1"
          boxSizing="border-box"
          borderRadius="full"
          bg="accent.solid"
          color="accent.onSolid"
          fontSize="2xs"
          fontWeight="bold"
          fontVariantNumeric="tabular-nums"
        >
          {unread}
        </Box>
      ) : null}
    </SectionTab>
  );
}
