import { ReactNode, useId } from "react";

export interface ItemContentIds {
  label: string;
  description: string;
  shortcut: string;
}

interface ItemContentAriaOptions {
  description?: ReactNode;
  shortcut?: ReactNode;
  keyShortcuts?: string;
  /** The item's own `aria-label`, which then names it instead. */
  ariaLabel?: string;
}

/**
 * Names a menu row by its label alone, and describes it by its description
 * and shortcut, so a screen reader doesn't read all three as the name.
 * Spread `aria` on the item and pass `ids` to its ItemContent.
 */
export function useItemContentAria(options: ItemContentAriaOptions) {
  const { description, shortcut, keyShortcuts, ariaLabel } = options;
  const id = useId();
  const ids: ItemContentIds = {
    label: `${id}-label`,
    description: `${id}-description`,
    shortcut: `${id}-shortcut`,
  };
  const describedBy = [
    description ? ids.description : null,
    shortcut ? ids.shortcut : null,
  ].filter(Boolean);
  const aria = {
    "aria-labelledby":
      describedBy.length > 0 && ariaLabel === undefined ? ids.label : undefined,
    "aria-describedby":
      describedBy.length > 0 ? describedBy.join(" ") : undefined,
    "aria-keyshortcuts": keyShortcuts,
  };
  return { ids, aria };
}
