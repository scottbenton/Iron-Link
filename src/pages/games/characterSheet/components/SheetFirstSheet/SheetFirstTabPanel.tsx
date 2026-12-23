import { ReactNode } from "react";

import { TabPanel } from "ui/components/Tabs";

export interface SheetFirstTabPanelProps {
  value: string;
  /**
   * For content that scrolls itself and brings its own toolbar (the notes):
   * no padding, and the content fills the panel.
   */
  fill?: boolean;
  children: ReactNode;
}

/**
 * One of the Sheet First sheet's tab panels, scrolling under the tabs.
 * Panels stay mounted while hidden, so each keeps its scroll position and
 * the notes keep their open note.
 */
export function SheetFirstTabPanel(props: SheetFirstTabPanelProps) {
  const { value, fill, children } = props;
  return (
    <TabPanel
      value={value}
      keepMounted
      // Panda reads these at build time, so each value is a literal.
      css={{
        flex: "1 1 auto",
        minHeight: "0",
        minWidth: "0",
        display: fill ? "flex" : undefined,
        flexDirection: fill ? "column" : undefined,
        overflowY: fill ? undefined : "auto",
        padding: fill ? "0" : "4",
        "&[hidden]": { display: "none" },
      }}
    >
      {children}
    </TabPanel>
  );
}
