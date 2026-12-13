export interface ToastAnnouncement {
  message: string;
  /** The toast's action, such as "Undo", which the Toaster tells how to reach. */
  action?: string;
}

type Listener = (announcement: ToastAnnouncement) => void;

let listener: Listener | null = null;
let pending: ToastAnnouncement | null = null;

/**
 * Hands a toast's announcement to the mounted Toaster, which reads it
 * through `useAnnounce()`. A message sent before the Toaster mounts waits
 * for it.
 */
export function announceToast(announcement: ToastAnnouncement) {
  if (listener) listener(announcement);
  else pending = announcement;
}

export function subscribeToToastAnnouncements(next: Listener) {
  listener = next;
  if (pending !== null) {
    next(pending);
    pending = null;
  }
  return () => {
    if (listener === next) listener = null;
  };
}
