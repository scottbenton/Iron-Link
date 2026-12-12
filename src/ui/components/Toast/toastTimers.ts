interface Timer {
  /** Milliseconds left before the toast closes. */
  remaining: number;
  /** When the current run started, or null while held. */
  startedAt: number | null;
  timeout: ReturnType<typeof setTimeout> | undefined;
  onExpire: () => void;
}

const timers = new Map<string, Timer>();
let held = false;

function run(timer: Timer, id: string) {
  timer.startedAt = Date.now();
  timer.timeout = setTimeout(() => {
    timers.delete(id);
    timer.onExpire();
  }, timer.remaining);
}

function pause(timer: Timer) {
  if (timer.startedAt === null) return;
  clearTimeout(timer.timeout);
  timer.remaining = Math.max(
    0,
    timer.remaining - (Date.now() - timer.startedAt),
  );
  timer.startedAt = null;
  timer.timeout = undefined;
}

/**
 * Closes a toast after `duration` milliseconds of time not held. The Toaster
 * holds every timer while focus or the pointer is inside it, while the page
 * is hidden, and for good when notifications are kept until dismissed.
 * Sonner's own timers pause on hover only, so toasts are given to it with no
 * duration and timed here.
 */
export function startToastTimer(
  id: string,
  duration: number,
  onExpire: () => void,
) {
  clearToastTimer(id);
  const timer: Timer = {
    remaining: duration,
    startedAt: null,
    timeout: undefined,
    onExpire,
  };
  timers.set(id, timer);
  if (!held) run(timer, id);
}

export function clearToastTimer(id: string) {
  const timer = timers.get(id);
  if (!timer) return;
  clearTimeout(timer.timeout);
  timers.delete(id);
}

/** Holds or releases every toast's timer. The Toaster calls it. */
export function setToastTimersHeld(next: boolean) {
  if (next === held) return;
  held = next;
  timers.forEach((timer, id) => {
    if (held) pause(timer);
    else run(timer, id);
  });
}
