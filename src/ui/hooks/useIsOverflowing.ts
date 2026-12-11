import { useLayoutEffect, useState } from "react";

/**
 * Whether the element's content is wider or taller than its box, so the box
 * scrolls. Kept up to date as the box and its content resize. A box that
 * scrolls must take keyboard focus, so arrow keys can scroll it.
 */
export function useIsOverflowing(elementRef: { current: HTMLElement | null }) {
  const [overflowing, setOverflowing] = useState(false);
  useLayoutEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    const measure = () =>
      setOverflowing(
        element.scrollWidth > element.clientWidth + 1 ||
          element.scrollHeight > element.clientHeight + 1,
      );
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, [elementRef]);
  return overflowing;
}
