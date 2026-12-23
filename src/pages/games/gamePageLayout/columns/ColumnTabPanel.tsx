import { ReactNode } from "react";

import { TabPanel } from "ui/components/Tabs";
import { focusRing } from "ui/styles/focus";

export interface ColumnTabPanelProps {
  value: string;
  id?: string;
  /** Scroll on its own, under the column's tabs. */
  fill?: boolean;
  /** Leave out the padding, for content that sets its own. */
  flush?: boolean;
  children: ReactNode;
}

/**
 * One of a game page column's panels. Panels stay mounted while hidden, so
 * each keeps its scroll position and open sections.
 */
export function ColumnTabPanel(props: ColumnTabPanelProps) {
  const { value, id, fill, flush, children } = props;
  return (
    <TabPanel
      value={value}
      id={id}
      keepMounted
      // Panda reads these at build time, so each value is a literal. A panel
      // that scrolls is also the containing block for anything positioned
      // absolutely inside it, such as visually hidden text, so that content
      // stays in the panel's scroll rather than stretching the column's.
      css={{
        padding: flush ? "0" : "4",
        flex: fill ? "1 1 auto" : undefined,
        minHeight: fill ? "0" : undefined,
        overflowY: fill ? "auto" : undefined,
        position: fill ? "relative" : undefined,
        "&[hidden]": { display: "none" },
        // Inside the edge, as a scrolling column clips anything outside it.
        _focusVisible: focusRing.inset,
      }}
    >
      {children}
    </TabPanel>
  );
}
