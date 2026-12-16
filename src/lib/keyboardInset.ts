// What the keyboard inset is computed from.
export interface KeyboardInsetInput {
  // The layout viewport's height with no keyboard: the tallest it has been at
  // its current width (see `trackFullHeight`).
  fullHeight: number;
  // `visualViewport.height`: what is left visible above the keyboard, in the
  // pinch zoom's CSS pixels.
  visualHeight: number;
  // `visualViewport.scale`: the pinch zoom, 1 with none.
  scale: number;
}

// The height of an on-screen keyboard in whole CSS pixels, 0 with none: how
// much shorter the visible area is than the full layout viewport.
//
// Where the visible area sits does not count. With the keyboard up, browsers
// scroll the visible area within a layout viewport that keeps its full
// height, down to its very bottom at the end of a page, so the gap below it
// says nothing about the keyboard. Its height does.
export function computeKeyboardInset(input: KeyboardInsetInput): number {
  const { fullHeight, visualHeight, scale } = input;
  return Math.max(0, Math.round(fullHeight - visualHeight * scale));
}

// The layout viewport's full height and the width it was measured at.
export interface FullHeight {
  width: number;
  height: number;
}

// The full height once the layout viewport measures `width` by `height`: the
// tallest it has been at this width. Where the page asks to be resized for
// the keyboard (`interactive-widget=resizes-content`, Android browsers) the
// layout viewport itself shrinks, so its current height would hide the
// keyboard. A new width, as on rotating the phone, starts over.
//
// Browser chrome that hides as the page scrolls, such as Firefox's address
// bar, can leave the full height a little taller than the window it shows,
// which reads as an inset smaller than `KEYBOARD_OPEN_MIN_INSET`.
export function trackFullHeight(
  previous: FullHeight | null,
  width: number,
  height: number,
): FullHeight {
  if (!previous || previous.width !== width) return { width, height };
  return { width, height: Math.max(previous.height, height) };
}

// The least inset that counts as an on-screen keyboard. Smaller ones come
// from browser chrome: an address bar collapsing or Safari's form bar. An
// iPad's floating keyboard and a hardware keyboard leave no inset, so they
// count as no keyboard.
export const KEYBOARD_OPEN_MIN_INSET = 150;

// What the keyboard overlap is computed from.
export interface KeyboardOverlapInput {
  // The layout viewport's height as it is now.
  layoutHeight: number;
  // `visualViewport.height`, as for `computeKeyboardInset`.
  visualHeight: number;
  // `visualViewport.scale`, as for `computeKeyboardInset`.
  scale: number;
}

// How much of the page an on-screen keyboard covers, in whole CSS pixels: its
// height less what the layout viewport shrank by to make room for it. Where
// the page is resized for the keyboard (`interactive-widget=resizes-content`,
// Android browsers) the page ends at the keyboard's top and nothing is
// covered. Elsewhere, as on iOS, the keyboard covers the bottom of the page
// by its whole height. Browser chrome that shows and hides as the page
// scrolls changes both heights alike, so it leaves the overlap as it is.
export function computeKeyboardOverlap(input: KeyboardOverlapInput): number {
  const { layoutHeight, visualHeight, scale } = input;
  return Math.max(0, Math.round(layoutHeight - visualHeight * scale));
}

// Whether an inset from `computeKeyboardInset` is an on-screen keyboard.
export function isKeyboardOpen(inset: number): boolean {
  return inset >= KEYBOARD_OPEN_MIN_INSET;
}

// Where the visible area sits within the layout viewport.
export interface VisibleArea {
  // The keyboard's height (see `computeKeyboardInset`).
  inset: number;
  // How much of the page the keyboard covers (see `computeKeyboardOverlap`).
  overlap: number;
  // `visualViewport.offsetTop`: how far the visible area sits below the
  // layout viewport's top, as when iOS scrolls the page up to keep a focused
  // field clear of the keyboard.
  offsetTop: number;
  // `visualViewport.scale`: the pinch zoom, 1 with none.
  scale: number;
}

export function isSameVisibleArea(a: VisibleArea, b: VisibleArea): boolean {
  return (
    a.inset === b.inset &&
    a.overlap === b.overlap &&
    a.offsetTop === b.offsetTop &&
    a.scale === b.scale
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
