import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { ReactElement, ReactNode } from "react";

import { tooltipPopupStyles, tooltipPositionerStyles } from "./tooltipStyles";

export interface TooltipProps {
  /** What the tooltip says. */
  title: ReactNode;
  /** The element it describes; must accept a ref and props. */
  children: ReactElement;
  side?: "top" | "bottom" | "left" | "right";
  /**
   * Render the trigger alone, with no tooltip. The tooltip is never part of
   * the trigger's accessible name or description, so a screen reader hears
   * none of it: a trigger whose tooltip says something it doesn't (an icon
   * button) names itself with aria-label, or holds the text visually hidden.
   */
  disabled?: boolean;
}

/**
 * A hover and focus hint, shown to sight only. Its trigger must be focusable
 * for keyboard users to see it, and must say the same to screen readers.
 * Wrap the app in UIProvider for a shared delay.
 */
export function Tooltip(props: TooltipProps) {
  const { title, children, side = "top", disabled } = props;
  if (disabled || title === undefined || title === null || title === "") {
    return children;
  }
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner
          className={tooltipPositionerStyles}
          side={side}
          sideOffset={6}
        >
          <BaseTooltip.Popup className={tooltipPopupStyles}>
            {title}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}

export const TooltipProvider = BaseTooltip.Provider;
