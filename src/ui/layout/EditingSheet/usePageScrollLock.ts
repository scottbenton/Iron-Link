import { useEffect } from "react";

let locks = 0;
let previousOverflow = "";
let lastTouch: { x: number; y: number } | null = null;

function scrollsFurther(element: Element, dx: number, dy: number): boolean {
  const style = getComputedStyle(element);
  if (Math.abs(dy) >= Math.abs(dx)) {
    if (!/auto|scroll/.test(style.overflowY)) return false;
    // A finger moving down shows what is above.
    return dy > 0
      ? element.scrollTop > 0
      : element.scrollTop + element.clientHeight < element.scrollHeight - 1;
  }
  if (!/auto|scroll/.test(style.overflowX)) return false;
  return dx > 0
    ? element.scrollLeft > 0
    : element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
}

function onTouchStart(event: TouchEvent) {
  const touch = event.touches[0];
  lastTouch = touch ? { x: touch.clientX, y: touch.clientY } : null;
}

// A drag that no box under the finger can scroll any further would move the
// page, or on iOS pan the window over it while the keyboard is up, so it is
// stopped. Pinches are left to the browser.
function onTouchMove(event: TouchEvent) {
  const touch = event.touches[0];
  if (event.touches.length !== 1 || !touch || !lastTouch) return;
  const dx = touch.clientX - lastTouch.x;
  const dy = touch.clientY - lastTouch.y;
  lastTouch = { x: touch.clientX, y: touch.clientY };
  if (!event.cancelable || (dx === 0 && dy === 0)) return;

  const root = document.documentElement;
  let element = event.target instanceof Element ? event.target : null;
  while (element && element !== root && element !== document.body) {
    if (scrollsFurther(element, dx, dy)) return;
    element = element.parentElement;
  }
  event.preventDefault();
}

// Stops the page scrolling while `active`: whatever covers it keeps every
// touch, and the page stays where it was underneath. Overflow alone doesn't
// stop iOS panning the window while the keyboard is up, so drags are checked
// too: one goes ahead only where a box under the finger can scroll with it.
// Several callers may hold the lock at once; the page scrolls again once the
// last lets go.
export function usePageScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    if (locks === 0) {
      previousOverflow = root.style.overflow;
      root.style.overflow = "hidden";
      document.addEventListener("touchstart", onTouchStart, { passive: true });
      document.addEventListener("touchmove", onTouchMove, { passive: false });
    }
    locks += 1;
    return () => {
      locks -= 1;
      if (locks === 0) {
        root.style.overflow = previousOverflow;
        document.removeEventListener("touchstart", onTouchStart);
        document.removeEventListener("touchmove", onTouchMove);
        lastTouch = null;
      }
    };
  }, [active]);
}
