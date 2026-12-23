import { useLayoutEffect, useSyncExternalStore } from "react";

import { useFocusWithin } from "../../hooks/useFocusWithin";
import { usePointerWithin } from "../../hooks/usePointerWithin";
import { setToastTimersHeld } from "./toastTimers";

function subscribeToVisibility(listener: () => void) {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
}

/**
 * Holds every toast's timer while focus or the pointer is inside `ref`'s
 * element (the toasts and Clear All), while the page is hidden, and for as
 * long as `keepUntilDismissed` is on. Sonner pauses on hover only, so a
 * keyboard or screen reader user reaching Undo could see it close first.
 */
export function useHoldToastTimers(
  ref: { current: HTMLElement | null },
  recheckKey: unknown,
  keepUntilDismissed: boolean,
) {
  const focusWithin = useFocusWithin(ref, recheckKey);
  const pointerWithin = usePointerWithin(ref);
  const pageHidden = useSyncExternalStore(
    subscribeToVisibility,
    () => document.hidden,
    () => false,
  );
  const held = keepUntilDismissed || focusWithin || pointerWithin || pageHidden;
  useLayoutEffect(() => {
    setToastTimersHeld(held);
  }, [held]);
  useLayoutEffect(() => () => setToastTimersHeld(false), []);
}
