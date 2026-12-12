import { ReactNode } from "react";

import {
  menuItemDescriptionStyles,
  menuItemIconStyles,
  menuItemLabelStyles,
  menuItemShortcutStyles,
} from "./menuStyles";
import { ItemContentIds } from "./useItemContentAria";

export interface ItemContentProps {
  /** An icon before the label. */
  icon?: ReactNode;
  /** A second line under the label. */
  description?: ReactNode;
  /**
   * Right-hand text: a keyboard shortcut ("Ctrl K") or a short value. It
   * describes the item rather than naming it.
   */
  shortcut?: ReactNode;
  /**
   * The shortcut for screen readers, in `aria-keyshortcuts` syntax
   * ("Control+K"), since the shown wording isn't a valid value.
   */
  keyShortcuts?: string;
  /** Leave room for an icon on a row without one, so labels line up. */
  inset?: boolean;
  children?: ReactNode;
}

/**
 * A row's parts in order: icon, label, shortcut, then a checkbox or radio
 * indicator at the end, so checkable rows line up with plain ones.
 */
export function ItemContent(
  props: ItemContentProps & { indicator?: ReactNode; ids?: ItemContentIds },
) {
  const { icon, description, shortcut, children, indicator, ids } = props;
  return (
    <>
      {icon && (
        <span className={menuItemIconStyles} aria-hidden>
          {icon}
        </span>
      )}
      <span className={menuItemLabelStyles}>
        <span id={ids?.label}>{children}</span>
        {description && (
          <span id={ids?.description} className={menuItemDescriptionStyles}>
            {description}
          </span>
        )}
      </span>
      {shortcut && (
        <span id={ids?.shortcut} className={menuItemShortcutStyles}>
          {shortcut}
        </span>
      )}
      {indicator}
    </>
  );
}
