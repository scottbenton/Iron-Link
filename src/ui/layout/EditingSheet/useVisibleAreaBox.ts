import { RefObject, useLayoutEffect, useRef } from "react";

// How long the visible area stays still before it counts as settled: the
// keyboard opens and closes over a few hundred milliseconds of resizes.
export const VISIBLE_AREA_SETTLE_MS = 150;

const BOX_PROPERTIES = ["top", "left", "width", "height"] as const;

// Below this share of the visible area, the part of the bounds that can be
// seen is too small to edit in, and the box takes the whole visible area.
const MIN_BOUNDED_SHARE = 1 / 3;

function writeBox(element: HTMLElement, bounds: HTMLElement | null) {
  const area = window.visualViewport;
  // Without a visual viewport the sheet's own styles fill the window.
  if (!area) return;
  let top = area.offsetTop;
  let left = area.offsetLeft;
  let bottom = top + area.height;
  let right = left + area.width;
  if (bounds) {
    const rect = bounds.getBoundingClientRect();
    const boundedTop = Math.max(top, rect.top);
    const boundedBottom = Math.min(bottom, rect.bottom);
    if (boundedBottom - boundedTop >= area.height * MIN_BOUNDED_SHARE) {
      top = boundedTop;
      bottom = boundedBottom;
      left = Math.max(left, rect.left);
      right = Math.min(right, rect.right);
    }
  }
  element.style.top = `${top}px`;
  element.style.left = `${left}px`;
  element.style.width = `${right - left}px`;
  element.style.height = `${bottom - top}px`;
}

// While `active`, keeps a fixed element over exactly the part of the page
// that can be seen: above an on-screen keyboard, and on the part of the page
// a browser has panned to. With `bounds`, only over the part of that
// element that can be seen, unless too little of it can. Written to the element outside React, once a
// frame at most. `onSettle` is called once the box first fits and again each
// time the visible area stops resizing, such as once the keyboard is open.
// A pan alone moves the box without it, so reading never pulls the text
// back to the caret.
export function useVisibleAreaBox(
  element: RefObject<HTMLElement | null>,
  active: boolean,
  onSettle?: () => void,
  bounds?: RefObject<HTMLElement | null>,
) {
  const settle = useRef(onSettle);
  settle.current = onSettle;

  useLayoutEffect(() => {
    const box = element.current;
    if (!active || !box) return;
    const boundsElement = bounds?.current ?? null;
    writeBox(box, boundsElement);

    let frame = 0;
    let timer = 0;
    function scheduleSettle() {
      window.clearTimeout(timer);
      timer = window.setTimeout(
        () => settle.current?.(),
        VISIBLE_AREA_SETTLE_MS,
      );
    }
    function onMove() {
      if (frame === 0) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          writeBox(box!, boundsElement);
        });
      }
    }
    function onResize() {
      onMove();
      scheduleSettle();
    }

    const area = window.visualViewport;
    area?.addEventListener("resize", onResize);
    area?.addEventListener("scroll", onMove);
    scheduleSettle();
    return () => {
      area?.removeEventListener("resize", onResize);
      area?.removeEventListener("scroll", onMove);
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      for (const property of BOX_PROPERTIES) box.style.removeProperty(property);
    };
  }, [element, active, bounds]);
}
