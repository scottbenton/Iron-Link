// What the keyboard inset is computed from: the layout viewport's height and
// the visual viewport's box within it.
export interface KeyboardInsetInput {
  // The height of the box `position: fixed` elements are laid out against,
  // read from a fixed probe filling it. An on-screen keyboard does not shrink
  // it in mobile Safari or current Chrome. Not `innerHeight`, which Firefox on
  // Android reports without its dynamic toolbar.
  layoutHeight: number;
  // `visualViewport.height`: what is left visible above the keyboard.
  visualHeight: number;
  // `visualViewport.offsetTop`: how far the visual viewport sits below the
  // layout viewport's top. iOS scrolls the layout viewport up to keep a
  // focused field in view, which moves the visible area without changing its
  // height.
  visualOffsetTop: number;
}

// How far the bottom of the visible area sits above the bottom of the fixed
// layout box, in whole CSS pixels: the height of an on-screen keyboard, or 0
// with none. Something fixed to that box's bottom sits on the keyboard once it
// is raised by this much.
//
// Counting the offset keeps a bar on the keyboard while iOS scrolls the layout
// viewport: the visible area's bottom edge is its offset plus its height,
// wherever the scroll put it.
export function computeKeyboardInset(input: KeyboardInsetInput): number {
  const { layoutHeight, visualHeight, visualOffsetTop } = input;
  return Math.max(
    0,
    Math.round(layoutHeight - (visualHeight + visualOffsetTop)),
  );
}

// The least inset that counts as an on-screen keyboard. Smaller gaps come
// from browser chrome: an address bar collapsing or Safari's form bar. An
// iPad's floating keyboard and a hardware keyboard leave no inset, so they
// count as no keyboard.
export const KEYBOARD_OPEN_MIN_INSET = 150;

// Whether an inset from `computeKeyboardInset` is an on-screen keyboard.
export function isKeyboardOpen(inset: number): boolean {
  return inset >= KEYBOARD_OPEN_MIN_INSET;
}

// Where the visible area sits within the layout viewport.
export interface VisibleArea {
  // See `computeKeyboardInset`. While pinch zoomed it also counts the part of
  // the layout box below the zoomed view.
  inset: number;
  // `visualViewport.offsetTop`: how far the visible area sits below the
  // layout viewport's top, as when iOS scrolls the page up to keep a focused
  // field clear of the keyboard.
  offsetTop: number;
  // `visualViewport.scale`: the pinch zoom, 1 with none.
  scale: number;
}

export function isSameVisibleArea(a: VisibleArea, b: VisibleArea): boolean {
  return (
    a.inset === b.inset && a.offsetTop === b.offsetTop && a.scale === b.scale
  );
}

// How far to move a toolbar pinned to the top of its scroller down, in whole
// CSS pixels, so it stays at the top of the visible area: 0 while its top,
// `top` in layout viewport coordinates, is already in view. The browser can
// scroll the layout viewport's top out of view to keep a caret clear of the
// keyboard, taking a sticky toolbar with it. While the page is pinch zoomed
// the toolbar stays put, like the rest of the page.
export function getPinnedToolbarShift(area: VisibleArea, top: number): number {
  if (area.scale !== 1) return 0;
  return Math.max(0, Math.round(area.offsetTop - top));
}
