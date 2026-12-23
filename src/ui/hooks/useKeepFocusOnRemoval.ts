import { FocusEvent, useLayoutEffect, useRef } from "react";

/** Where a focused element sat: its item, if any, and that item's index. */
export interface FocusedPosition {
  key?: string;
  index: number;
}

interface KeepFocusOnRemovalOptions {
  /** Where a newly focused element sits; null to leave it untracked. */
  locate: (target: HTMLElement) => FocusedPosition | null;
  /** What takes focus once the tracked element has gone. */
  getReplacement: (lost: FocusedPosition) => HTMLElement | null | undefined;
}

/**
 * Keeps focus from falling to the page when the element holding it is
 * removed: a dismissed card, a deleted entry, an action that goes once used.
 * Returns an `onFocus` handler for the container. After any render that
 * removed the tracked element, and only while nothing else has focus, the
 * element `getReplacement` names is focused.
 */
export function useKeepFocusOnRemoval(options: KeepFocusOnRemovalOptions) {
  const { locate, getReplacement } = options;
  const focused = useRef<{
    element: HTMLElement;
    position: FocusedPosition;
  } | null>(null);

  useLayoutEffect(() => {
    const lost = focused.current;
    if (!lost || lost.element.isConnected) return;
    focused.current = null;
    const active = document.activeElement;
    if (active && active !== document.body) return;
    getReplacement(lost.position)?.focus();
  });

  return (event: FocusEvent<HTMLElement>) => {
    const position = locate(event.target);
    focused.current = position ? { element: event.target, position } : null;
  };
}

/** The item now at `index`, or the last one if the list got shorter. */
export function itemAtOrBefore<T>(items: readonly T[], index: number) {
  return index < 0 ? undefined : items[Math.min(index, items.length - 1)];
}
