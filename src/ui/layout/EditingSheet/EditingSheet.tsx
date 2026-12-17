import { PropsWithChildren, useLayoutEffect, useRef } from "react";

import { CssProp, withCssProp } from "ui/styles/cssProp";

import { css, cx } from "styled-system/css";

import { usePageScrollLock } from "./usePageScrollLock";
import { useVisibleAreaBox } from "./useVisibleAreaBox";

const placeStyles = css({
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
});

const sheetStyles = css({
  display: "flex",
  flexDirection: "column",
  flex: "1 1 auto",
  minHeight: 0,
  "&[data-scrolls]": { overflowY: "auto" },
  "&[data-open]": {
    position: "fixed",
    // Replaced from the visual viewport while open, where there is one.
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    zIndex: "drawer",
    background: "bg.surface",
    overflowY: "auto",
    // A scroll that reaches the sheet's end never moves the page behind.
    overscrollBehavior: "contain",
  },
  "&[data-open]:not([data-in-place])": {
    paddingInline:
      "env(safe-area-inset-left, 0px) env(safe-area-inset-right, 0px)",
  },
});

export interface EditingSheetProps extends PropsWithChildren, CssProp {
  /**
   * Open, the content covers the visible part of the window and scrolls
   * there, while the page behind it stays still. Closed, it sits in the
   * page like any other box.
   */
  open: boolean;
  /**
   * Whether the content scrolls inside this box while closed too. Without
   * it, a closed sheet grows with its content and the page scrolls.
   */
  scrolls?: boolean;
  /**
   * Open, cover only the part of its own place that can be seen, rather than
   * the whole visible window, so what is around the place on the page (tabs
   * above it, a bottom nav below) stays in reach. Where little of the place
   * can be seen, it still takes the whole visible window.
   */
  inPlace?: boolean;
  /**
   * Called once the open sheet fits the visible area, and again whenever
   * that area stops resizing, such as once an on-screen keyboard is up: the
   * moment to bring a caret into view.
   */
  onSettle?: () => void;
  className?: string;
}

/**
 * A box that can lift its content over the whole visible window without
 * remounting it, for editing on a phone: an editor inside keeps its focus,
 * its caret and the on-screen keyboard as the sheet opens.
 *
 * Open, it sizes itself to the visible area (above the keyboard, on
 * whichever part of the page the browser has panned to), or to the part of
 * its place within it (`inPlace`), and locks the page behind it. Its place in the page keeps the size it had, so nothing behind
 * moves, and the content comes back to that place as it closes. A toolbar
 * inside can stick to its top, where the keyboard never reaches.
 */
export function EditingSheet(props: EditingSheetProps) {
  const { open, scrolls, inPlace, onSettle, className, children } =
    withCssProp(props);

  const place = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  // Written outside React, so the place is measured before the sheet
  // leaves it.
  useLayoutEffect(() => {
    const placeElement = place.current;
    const sheetElement = sheet.current;
    if (!open || !placeElement || !sheetElement) return;
    placeElement.style.minHeight = `${placeElement.offsetHeight}px`;
    sheetElement.setAttribute("data-open", "");
    return () => {
      sheetElement.removeAttribute("data-open");
      placeElement.style.removeProperty("min-height");
    };
  }, [open]);
  useVisibleAreaBox(sheet, open, onSettle, inPlace ? place : undefined);
  usePageScrollLock(open);

  return (
    <div ref={place} className={cx(placeStyles, className)}>
      <div
        ref={sheet}
        className={sheetStyles}
        data-scrolls={scrolls ? "" : undefined}
        data-in-place={inPlace ? "" : undefined}
      >
        {children}
      </div>
    </div>
  );
}
