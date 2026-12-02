import { ReactNode } from "react";

import { Stack } from "ui/primitives";

import { TabPanel } from "../../components/Tabs";
import { Text } from "../../components/Text";
import type { LayoutSection } from "../shared/layoutPanel";
import { ColumnTabs } from "./ColumnTabs";

/**
 * A side column with its own tabs, for the layout stories: the open tab is
 * kept by the story, so a collapsed sidebar's rail and the column share it.
 * `content` fills a tab; tabs without any show their name.
 */
export function SectionedColumnPlaceholder(props: {
  label: string;
  sections: LayoutSection[];
  section: string;
  onSectionChange: (section: string) => void;
  content?: Record<string, ReactNode>;
}) {
  const { label, sections, section, onSectionChange, content = {} } = props;
  return (
    <ColumnTabs
      label={label}
      sections={sections}
      value={section}
      onValueChange={onSectionChange}
    >
      {sections.map((tab) => (
        <TabPanel key={tab.id} value={tab.id}>
          {content[tab.id] ?? (
            <Stack padding="4">
              <Text color="muted">{tab.title}</Text>
            </Stack>
          )}
        </TabPanel>
      ))}
    </ColumnTabs>
  );
}
