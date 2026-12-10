import { ReactNode } from "react";

import {
  SectionTab,
  SectionTabList,
  SectionTabWell,
  Tabs,
} from "ui/components/Tabs";

export interface SheetFirstTabCardProps<T extends string> {
  /** Names the tab list, such as "Sheet Sections". */
  label: string;
  tabs: { id: T; title: string }[];
  value: T;
  onValueChange: (value: T) => void;
  /** A SheetFirstTabPanel for each tab. */
  children: ReactNode;
}

/**
 * The Sheet First page's tabs, the notes last, in one card most of the
 * screen tall. Each panel scrolls under the tabs, so marking a track never
 * moves the reader's place in a note; the page scrolls the band above away
 * to show all of the card.
 */
export function SheetFirstTabCard<T extends string>(
  props: SheetFirstTabCardProps<T>,
) {
  const { label, tabs, value, onValueChange, children } = props;

  return (
    <Tabs
      value={value}
      onValueChange={(next) => onValueChange(next as T)}
      css={{
        flex: "1 0 auto",
        height: "75lvh",
        minHeight: "28rem",
        display: "flex",
        flexDirection: "column",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: "border.default",
        borderRadius: "lg",
        background: "bg.surface",
        overflow: "hidden",
      }}
    >
      <SectionTabWell align="start">
        <SectionTabList aria-label={label} align="start">
          {tabs.map((tab) => (
            <SectionTab key={tab.id} value={tab.id}>
              {tab.title}
            </SectionTab>
          ))}
        </SectionTabList>
      </SectionTabWell>
      {children}
    </Tabs>
  );
}
