import { useEffect, useState } from "react";

import {
  FullHeight,
  VisibleArea,
  computeKeyboardInset,
  computeKeyboardOverlap,
  isKeyboardOpen,
  isSameVisibleArea,
  trackFullHeight,
} from "lib/keyboardInset";

// How long the overlap must hold still before `useSettledKeyboardOverlap`
// reports it: past the gaps between a keyboard animation's frames, short
// enough that the caret's clearance lands as the keyboard does.
export const KEYBOARD_INSET_SETTLE_MS = 100;

// Class of the hidden probe the layout height is read from.
export const KEYBOARD_INSET_PROBE_CLASS = "keyboard-inset-probe";

type AreaListener = (area: VisibleArea) => void;

const NO_KEYBOARD: VisibleArea = {
  inset: 0,
  overlap: 0,
  offsetTop: 0,
  scale: 1,
};

const listeners = new Set<AreaListener>();
let area = NO_KEYBOARD;
let probe: HTMLElement | null = null;
let frame: number | null = null;
// Kept while nothing subscribes, so a toolbar mounted while the keyboard is
// up, as on switching notes, still measures it against the page's full
// height.
let fullHeight: FullHeight | null = null;

// A fixed box filling the viewport fixed elements are laid out against. Its
// size is the layout viewport's, which `innerHeight` is not everywhere:
// Firefox on Android reports the window without its dynamic toolbar while
// fixed elements still sit above it, which would miscount the keyboard by the
// toolbar's height.
function createProbe(): HTMLElement {
  const element = document.createElement("div");
  element.className = KEYBOARD_INSET_PROBE_CLASS;
  element.setAttribute("aria-hidden", "true");
  element.style.cssText =
    "position:fixed;top:0;left:0;width:100%;height:100%;visibility:hidden;pointer-events:none;";
  return element;
}

function readArea(): VisibleArea {
  const viewport = window.visualViewport;
  if (!viewport || !probe) return NO_KEYBOARD;
  const layout = probe.getBoundingClientRect();
  fullHeight = trackFullHeight(fullHeight, layout.width, layout.height);
  return {
    inset: computeKeyboardInset({
      fullHeight: fullHeight.height,
      visualHeight: viewport.height,
      scale: viewport.scale,
    }),
    overlap: computeKeyboardOverlap({
      layoutHeight: layout.height,
      visualHeight: viewport.height,
      scale: viewport.scale,
    }),
    offsetTop: viewport.offsetTop,
    scale: viewport.scale,
  };
}

function update() {
  frame = null;
  const next = readArea();
  if (isSameVisibleArea(next, area)) return;
  area = next;
  for (const listener of [...listeners]) listener(next);
}

// Every event within one frame costs one read: a keyboard animation fires
// several, and each read forces layout.
function scheduleUpdate() {
  if (frame !== null) return;
  frame = requestAnimationFrame(update);
}

function attach() {
  const viewport = window.visualViewport;
  if (!viewport) return;
  probe = createProbe();
  document.body.appendChild(probe);
  viewport.addEventListener("resize", scheduleUpdate);
  viewport.addEventListener("scroll", scheduleUpdate);
  // iOS momentum scrolling does not always fire the visual viewport's scroll.
  window.addEventListener("touchmove", scheduleUpdate, { passive: true });
  area = readArea();
}

function detach() {
  const viewport = window.visualViewport;
  if (viewport) {
    viewport.removeEventListener("resize", scheduleUpdate);
    viewport.removeEventListener("scroll", scheduleUpdate);
    window.removeEventListener("touchmove", scheduleUpdate);
  }
  if (frame !== null) cancelAnimationFrame(frame);
  frame = null;
  probe?.remove();
  probe = null;
  area = NO_KEYBOARD;
}

// Calls `listener` with the visible area (the on-screen keyboard's height in
// CSS pixels, 0 with none, how much of the page it covers, how far the area
// sits below the layout viewport's top, and the pinch zoom) at once, then at most once per frame while it
// changes. For code that writes to the DOM directly to follow the visible area
// frame by frame without a React render; anything that renders reads
// `useSettledKeyboardOverlap` or `useKeyboardOpen`.
//
// One shared set of listeners and one probe however many subscribe: the first
// subscriber attaches them and the last removes them. Without the visual
// viewport API (jsdom, very old browsers) there is never a keyboard.
export function subscribeVisibleArea(listener: AreaListener): () => void {
  // Wrapped, so the same function subscribed twice is two subscriptions.
  const entry: AreaListener = (value) => listener(value);
  listeners.add(entry);
  if (listeners.size === 1) attach();
  listener(area);
  return () => {
    if (!listeners.delete(entry)) return;
    if (listeners.size === 0) detach();
  };
}

// How much of the page the keyboard covers (see `computeKeyboardOverlap`),
// once it has held still for `KEYBOARD_INSET_SETTLE_MS`: one update per
// keyboard open or close rather than one per frame of its motion, so React
// and the editor do their work once. The first reading applies at once.
export function useSettledKeyboardOverlap(): number {
  const [settled, setSettled] = useState(0);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    let first = true;
    let last = 0;
    const unsubscribe = subscribeVisibleArea(({ overlap: value }) => {
      // The area can move without the overlap changing.
      if (!first && value === last) return;
      last = value;
      if (first) {
        first = false;
        setSettled(value);
        return;
      }
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        setSettled(value);
      }, KEYBOARD_INSET_SETTLE_MS);
    });
    return () => {
      if (timer !== null) clearTimeout(timer);
      unsubscribe();
    };
  }, []);
  return settled;
}

// Whether an on-screen keyboard is up (see `isKeyboardOpen`), from the moment
// its height crosses the threshold rather than once it settles. Where the
// page is resized for the keyboard, a bar that steps aside while it is up
// would otherwise sit just above it until a settled value came. Renders once
// per open or close.
export function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(
    () =>
      subscribeVisibleArea(({ inset }) => {
        setOpen(isKeyboardOpen(inset));
      }),
    [],
  );
  return open;
}
