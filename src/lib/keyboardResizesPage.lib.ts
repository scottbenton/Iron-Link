/**
 * Asks the browser to shrink the whole page to the space above the on-screen
 * keyboard, and returns a function that goes back to how it was. Browsers
 * that don't know the setting ignore it.
 *
 * By default the keyboard shrinks only the visual viewport, and Chromium on
 * Android can report that too short by a bar of its own that the keyboard
 * covers. With the page itself resized, the two heights agree.
 */
export function letKeyboardResizePage(): () => void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  if (!meta) return () => {};
  const before = meta.content;
  meta.content = `${before}, interactive-widget=resizes-content`;
  return () => {
    meta.content = before;
  };
}
