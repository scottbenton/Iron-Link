import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";

import { getRouteFocusKey } from "lib/routeFocus.lib";

// How long to wait for a page that is still loading to render its h1.
const HEADING_WAIT_MS = 3000;

function findPageHeading(main: HTMLElement) {
  return Array.from(main.querySelectorAll<HTMLElement>("h1")).find(
    (heading) => !heading.closest("[hidden]"),
  );
}

function focusHeading(heading: HTMLElement) {
  if (!heading.hasAttribute("tabindex")) {
    heading.setAttribute("tabindex", "-1");
    // Lets App.css drop the focus ring on a heading that is only focused
    // here, never by Tab.
    heading.setAttribute("data-route-focus", "");
  }
  heading.focus({ preventScroll: true });
}

// Moves focus to the page's h1, or to <main> until the h1 renders, so a
// screen reader reads where it has arrived. Returns a cleanup that stops
// waiting for the h1.
export function focusPageStart(main: HTMLElement): () => void {
  const heading = findPageHeading(main);
  if (heading) {
    focusHeading(heading);
    return () => {};
  }

  main.focus({ preventScroll: true });
  const observer = new MutationObserver(() => {
    // The reader has moved on; leave focus where they put it.
    if (document.activeElement !== main) {
      stop();
      return;
    }
    const found = findPageHeading(main);
    if (found) {
      stop();
      focusHeading(found);
    }
  });
  const timeout = window.setTimeout(() => stop(), HEADING_WAIT_MS);
  function stop() {
    observer.disconnect();
    window.clearTimeout(timeout);
  }
  observer.observe(main, { childList: true, subtree: true });
  return stop;
}

/**
 * Marks where focus goes when the path changes within one page (see
 * getRouteFocusKey), such as the heading of a reference item that opens
 * beside its list. `"always"` takes focus on every such change while it is
 * shown; `"if-lost"` only when the control that had focus went away with
 * the old content. Without a target, a lost focus goes to the page's start.
 * Spread it onto the element; it is focused from script only, so it gets no
 * focus ring.
 */
export function routeFocusTarget(when: "always" | "if-lost") {
  return {
    "data-route-focus-target": when,
    "data-route-focus": "",
    tabIndex: -1,
  } as const;
}

function findRouteFocusTarget(main: HTMLElement, focusLost: boolean) {
  const find = (when: string) =>
    Array.from(
      main.querySelectorAll<HTMLElement>(`[data-route-focus-target="${when}"]`),
    ).find((element) => !element.closest("[hidden]"));
  return find("always") ?? (focusLost ? find("if-lost") : undefined);
}

// Puts a new page at its top, in the document and in <main> (which scrolls
// when the shell fills the screen), as a full page load would.
function scrollPageToTop(main: HTMLElement) {
  const scroller = document.scrollingElement ?? document.documentElement;
  scroller.scrollTop = 0;
  main.scrollTop = 0;
}

// After client-side navigation (never the first load), moves focus for a
// screen reader. On a new page it goes to the page's start, and a page
// reached by a link also starts at its top (stepping back or forward through
// history leaves the scroll to the browser). Within a page it goes to the
// page's route focus target, or to the page's start when the control that
// had focus went away. Search and hash changes (open notes, dialogs) are not
// navigation here.
export function useFocusPageOnNavigate(mainId: string) {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const previousPathname = useRef<string | null>(null);

  useEffect(() => {
    const previous = previousPathname.current;
    previousPathname.current = pathname;
    if (previous === null || previous === pathname) return;

    const main = document.getElementById(mainId);
    if (!main) return;

    if (getRouteFocusKey(previous) !== getRouteFocusKey(pathname)) {
      if (navigationType !== "POP") scrollPageToTop(main);
      return focusPageStart(main);
    }

    const active = document.activeElement;
    const focusLost = !active || active === document.body;
    const target = findRouteFocusTarget(main, focusLost);
    if (target) {
      target.focus();
      return;
    }
    if (focusLost) return focusPageStart(main);
  }, [pathname, mainId, navigationType]);
}
