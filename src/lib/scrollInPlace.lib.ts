// A box whose content rounds up to a pixel taller than it does not scroll.
const ROUNDING = 1;

/**
 * What scrolls `element` up and down: the nearest box around it with
 * somewhere to scroll to, or the document. Null where nothing scrolls.
 */
export function getVerticalScroller(element: HTMLElement): HTMLElement | null {
  const canScroll = (box: Element) =>
    box.scrollHeight > box.clientHeight + ROUNDING;

  let parent = element.parentElement;
  while (parent && parent !== document.body) {
    const { overflowY, position } = getComputedStyle(parent);
    if ((overflowY === "auto" || overflowY === "scroll") && canScroll(parent)) {
      return parent;
    }
    // A fixed box does not move with the document.
    if (position === "fixed") return null;
    parent = parent.parentElement;
  }
  const page = document.scrollingElement;
  return page instanceof HTMLElement && canScroll(page) ? page : null;
}

/**
 * Scrolls so `element`'s top is back at `top`, its place in the window
 * before the layout around it changed, as far as its scroller allows. The
 * boxes further out stay put, so a page that fits the screen is never pushed
 * off it.
 */
export function scrollBackInPlace(element: HTMLElement, top: number) {
  const scroller = getVerticalScroller(element);
  if (scroller) {
    scroller.scrollTop += element.getBoundingClientRect().top - top;
  }
}
