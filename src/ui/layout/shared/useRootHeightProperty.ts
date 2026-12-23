import { RefObject, useLayoutEffect } from "react";

/**
 * Keeps a custom property on the document's root set to an element's
 * height, in px, while the element is mounted, and removes it after.
 */
export function useRootHeightProperty(
  ref: RefObject<HTMLElement | null>,
  property: string,
) {
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const root = document.documentElement;
    const update = () => {
      root.style.setProperty(
        property,
        `${element.getBoundingClientRect().height}px`,
      );
    };
    update();
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(update);
    observer?.observe(element);
    return () => {
      observer?.disconnect();
      root.style.removeProperty(property);
    };
  }, [ref, property]);
}
