import { useEffect } from "react";

let locks = 0;
let previousOverflow = "";

// Stops the page scrolling while `active`: whatever covers it keeps every
// touch, and the page stays where it was underneath. Several callers may
// hold the lock at once; the page scrolls again once the last lets go.
export function usePageScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    if (locks === 0) {
      previousOverflow = root.style.overflow;
      root.style.overflow = "hidden";
    }
    locks += 1;
    return () => {
      locks -= 1;
      if (locks === 0) root.style.overflow = previousOverflow;
    };
  }, [active]);
}
