// Everything that can be a tab stop. The tabIndex check below drops what
// isn't one.
const TABBABLE_SELECTOR = [
  "a[href]",
  "button",
  "input:not([type=hidden])",
  "select",
  "textarea",
  "summary",
  "[contenteditable]:not([contenteditable=false])",
  "[tabindex]",
].join(", ");

/** Marks a focus guard, which is never a place to move focus to. */
export const FOCUS_GUARD_ATTRIBUTE = "data-focus-guard";

function tabStops(root: ParentNode): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)].filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.matches(":disabled") &&
      !element.hasAttribute(FOCUS_GUARD_ATTRIBUTE) &&
      !element.closest("[hidden], [inert]"),
  );
}

// Tries each in turn, since a stop can still refuse focus (one under
// `display: none`, say); true once one takes it.
function focusFirst(candidates: HTMLElement[]): boolean {
  for (const candidate of candidates) {
    candidate.focus();
    if (document.activeElement === candidate) return true;
  }
  return false;
}

/** Focuses the first tab stop inside `container`, or the last. */
export function focusWithin(
  container: HTMLElement,
  edge: "first" | "last",
): boolean {
  const stops = tabStops(container);
  return focusFirst(edge === "first" ? stops : stops.reverse());
}

/**
 * Focuses the tab stop that comes after `from` in the document, or before
 * it, as Tab and Shift+Tab would from there.
 */
export function focusBeside(
  from: Element,
  direction: "next" | "previous",
): boolean {
  const stops = tabStops(document).filter(
    (stop) => !from.contains(stop) && !stop.contains(from),
  );
  const following = (stop: HTMLElement) =>
    (from.compareDocumentPosition(stop) & Node.DOCUMENT_POSITION_FOLLOWING) !==
    0;
  return focusFirst(
    direction === "next"
      ? stops.filter(following)
      : stops.filter((stop) => !following(stop)).reverse(),
  );
}
