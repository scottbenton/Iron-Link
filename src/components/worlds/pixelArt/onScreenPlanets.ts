// Past this many generated planets on screen at once, they all show a still
// frame, which is a 48th of an animated strip to draw and keep.
export const STILL_FRAME_CUTOFF = 50;

export interface OnScreenPlanets {
  show: (id: string) => void;
  hide: (id: string) => void;
  subscribe: (listener: () => void) => () => void;
  // True while more planets are on screen than STILL_FRAME_CUTOFF.
  crowded: () => boolean;
}

// Tracks which of a map's generated planets are on screen, so each is drawn
// only while it is in view and a crowded view can fall back to stills.
export function createOnScreenPlanets(): OnScreenPlanets {
  const shown = new Set<string>();
  const listeners = new Set<() => void>();
  let crowded = false;
  const update = () => {
    const next = shown.size > STILL_FRAME_CUTOFF;
    if (next === crowded) return;
    crowded = next;
    for (const listener of listeners) listener();
  };
  return {
    show: (id) => {
      shown.add(id);
      update();
    },
    hide: (id) => {
      shown.delete(id);
      update();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    crowded: () => crowded,
  };
}
