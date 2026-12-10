import { Plus } from "@phosphor-icons/react";
import { ReactNode } from "react";

import {
  sketchBodyStyles,
  sketchPanelStyles,
  sketchStripStyles,
  sketchTabStyles,
} from "./gameLayoutSketchStyles";

export interface GameLayoutSketchPanelProps {
  /** How many tabs the strip across the top shows; the first is current. */
  tabs: number;
  /** The panel the layout is built around, drawn as a raised page. */
  main?: boolean;
  /** Fill the sheet column it sits in rather than taking a share of the row. */
  fill?: boolean;
  /** End the strip with the plus that adds a tab. */
  addButton?: boolean;
  children: ReactNode;
}

export function GameLayoutSketchPanel(props: GameLayoutSketchPanelProps) {
  const { tabs, main, fill, addButton, children } = props;
  return (
    <div
      className={sketchPanelStyles}
      data-main={main ? "" : undefined}
      data-fill={fill ? "" : undefined}
    >
      <div className={sketchStripStyles}>
        {Array.from({ length: tabs }, (_, index) => (
          <span
            key={index}
            className={sketchTabStyles}
            data-current={index === 0 ? "" : undefined}
          />
        ))}
        {addButton && <Plus size={8} weight="bold" />}
      </div>
      <div className={sketchBodyStyles}>{children}</div>
    </div>
  );
}
