import { RefObject, useLayoutEffect, useRef } from "react";

// How long the visible area stays still before it counts as settled: the
// keyboard opens and closes over a few hundred milliseconds of resizes.
export const VISIBLE_AREA_SETTLE_MS = 150;

const BOX_PROPERTIES = ["top", "left", "width", "height"] as const;

function writeBox(element: HTMLElement) {
  const area = window.visualViewport;
  // Without a visual viewport the sheet's own styles fill the window.
  if (!area) return;
  element.style.top = `${area.offsetTop}px`;
  element.style.left = `${area.offsetLeft}px`;
  element.style.width = `${area.width}px`;
  element.style.height = `${area.height}px`;
}

// While `active`, keeps a fixed element over exactly the part of the page
// that can be seen: above an on-screen keyboard, and on the part of the page
// a browser has panned to. Written to the element outside React, once a
// frame at most. `onSettle` is called once the box first fits and again each
// time the visible area stops changing, such as once the keyboard is open.
export function useVisibleAreaBox(
  element: RefObject<HTMLElement | null>,
  active: boolean,
  onSettle?: () => void,
) {
  const settle = useRef(onSettle);
  settle.current = onSettle;

  useLayoutEffect(() => {
    const box = element.current;
    if (!active || !box) return;
    writeBox(box);

    let frame = 0;
    let timer = 0;
    function scheduleSettle() {
      window.clearTimeout(timer);
      timer = window.setTimeout(
        () => settle.current?.(),
        VISIBLE_AREA_SETTLE_MS,
      );
    }
    function onChange() {
      if (frame === 0) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          writeBox(box!);
        });
      }
      scheduleSettle();
    }

    const area = window.visualViewport;
    area?.addEventListener("resize", onChange);
    area?.addEventListener("scroll", onChange);
    scheduleSettle();
    return () => {
      area?.removeEventListener("resize", onChange);
      area?.removeEventListener("scroll", onChange);
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      for (const property of BOX_PROPERTIES) box.style.removeProperty(property);
    };
  }, [element, active]);
}
