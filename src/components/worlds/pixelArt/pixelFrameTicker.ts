type FrameListener = (now: number) => void;

const FRAME_MS = 1000 / 30;
const listeners = new Set<FrameListener>();
let handle = 0;
let last = 0;

function tick(now: number) {
  handle = requestAnimationFrame(tick);
  if (now - last < FRAME_MS) return;
  last = now;
  for (const listener of listeners) listener(now);
}

// One animation frame loop for every playing pixel-art canvas, at about 30
// frames a second, running only while something listens. Returns the
// function that stops listening.
export function onPixelFrame(listener: FrameListener): () => void {
  listeners.add(listener);
  if (!handle) handle = requestAnimationFrame(tick);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && handle) {
      cancelAnimationFrame(handle);
      handle = 0;
    }
  };
}
