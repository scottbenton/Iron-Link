import { RefObject, useLayoutEffect } from "react";

/**
 * Narrows wrapped text to the width of its longest line. CSS keeps a
 * wrapped block as wide as the room it was given, which leaves a gap after
 * lines that break short, as balanced lines do. This measures the lines
 * after layout, again once the fonts are in, and again whenever the room
 * changes width, and gives text on one line no width of its own.
 *
 * `roomRef` is an element whose width follows the space the text has, not
 * the text, such as the row it sits in. `content` is the text, so a change
 * fits it again.
 */
export function useFitToLines(
  textRef: RefObject<HTMLElement | null>,
  roomRef: RefObject<HTMLElement | null>,
  content: string | undefined,
) {
  useLayoutEffect(() => {
    const text = textRef.current;
    const room = roomRef.current;
    if (!text || !room) return;
    let roomWidth = -1;
    const fit = () => {
      const width = room.getBoundingClientRect().width;
      if (width === roomWidth) return;
      roomWidth = width;
      text.style.width = "";
      const range = document.createRange();
      // jsdom, which the tests run in, lays out no lines to measure.
      if (typeof range.getClientRects !== "function") return;
      range.selectNodeContents(text);
      const lines = Array.from(range.getClientRects()).filter(
        (rect) => rect.width > 0,
      );
      const tops = new Set(lines.map((rect) => Math.round(rect.top)));
      if (tops.size < 2) return;
      const left = Math.min(...lines.map((rect) => rect.left));
      const right = Math.max(...lines.map((rect) => rect.right));
      text.style.width = `${Math.ceil(right - left)}px`;
    };
    fit();
    // Lines measured before the page's fonts arrive break in other places,
    // so they are measured again once the fonts are in.
    let stopped = false;
    document.fonts?.ready.then(() => {
      if (stopped) return;
      roomWidth = -1;
      fit();
    });
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(fit);
    observer?.observe(room);
    return () => {
      stopped = true;
      observer?.disconnect();
    };
  }, [textRef, roomRef, content]);
}
