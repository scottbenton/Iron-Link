import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

import { getRouteFocusKey } from "lib/routeFocus.lib";

export const REFERENCE_ITEM_HEADING_ID = "reference-item-heading";
export const REFERENCE_LIST_HEADING_ID = "reference-list-heading";

/**
 * Opening an item keeps the reader on the section's page, so route focus
 * leaves it alone. Moves focus to the item's heading instead, so its name is
 * read first. When the list comes back in place of an item (Back on a phone,
 * or an asset's breadcrumb) and took focus with it, moves focus to the list's
 * heading.
 *
 * Runs before the layout's route focus, which then sees focus in place.
 */
export function useReferenceItemFocus() {
  const { pathname } = useLocation();
  const previousPathname = useRef<string | null>(null);

  useEffect(() => {
    const previous = previousPathname.current;
    previousPathname.current = pathname;
    if (previous === null || previous === pathname) return;
    if (getRouteFocusKey(previous) !== getRouteFocusKey(pathname)) return;

    const itemHeading = document.getElementById(REFERENCE_ITEM_HEADING_ID);
    if (itemHeading) {
      itemHeading.focus();
      return;
    }
    const active = document.activeElement;
    if (active && active !== document.body) return;
    document.getElementById(REFERENCE_LIST_HEADING_ID)?.focus();
  }, [pathname]);
}
