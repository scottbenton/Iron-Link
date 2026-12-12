import { ReactNode } from "react";
import { toast as sonnerToast } from "sonner";

import { ToastCard, ToastTone } from "./ToastCard";
import { announceToast } from "./toastAnnouncements";
import { clearToastTimer, startToastTimer } from "./toastTimers";

export interface ToastAction {
  label: string;
  onClick: () => void;
  /** Keep the toast after the action runs. By default it closes. */
  keepOpen?: boolean;
}

export interface ToastOptions {
  /** Reuse an id to replace a toast that is still open. */
  id?: string;
  description?: ReactNode;
  /** A button such as Undo. */
  action?: ToastAction;
  /**
   * What a screen reader hears; defaults to the message (and a string
   * description). Pass `false` to stay silent.
   */
  announcement?: string | false;
  dismissLabel?: string;
  /** Allow a swipe to dismiss, as well as the Dismiss button. */
  swipeToDismiss?: boolean;
  /**
   * Milliseconds before it closes itself, paused while the pointer or focus
   * is in the toasts. Leave it out to keep it until dismissed, as the
   * library does by default. The Toaster can keep every toast until
   * dismissed (`keepUntilDismissed`).
   */
  duration?: number;
  /** Runs however the toast closes. */
  onDismiss?: () => void;
}

export interface ToastControls {
  id: string;
  dismiss: () => void;
}

export interface CustomToastOptions {
  id?: string;
  /** What a screen reader hears. A custom toast is silent without one. */
  announcement?: string;
  swipeToDismiss?: boolean;
  /** Milliseconds before it closes itself; kept until dismissed without. */
  duration?: number;
  onDismiss?: () => void;
}

export interface PromiseToastMessages<T> {
  loading: string;
  success: string | ((data: T) => string);
  error: string | ((error: unknown) => string);
}

let nextId = 0;
const openIds = new Set<string>();
/** The open toast with an action, if any. */
let actionToastId: string | null = null;

function createId() {
  nextId += 1;
  return `ui-toast-${nextId}`;
}

function dismiss(id: string) {
  sonnerToast.dismiss(id);
}

function dismissAll() {
  sonnerToast.dismiss();
}

interface CustomToastInternals {
  /** The action's label, which the announcement tells how to reach. */
  actionLabel?: string;
}

function showCustom(
  render: (controls: ToastControls) => ReactNode,
  options: CustomToastOptions,
  internals: CustomToastInternals,
): string {
  const id = options.id ?? createId();
  const controls: ToastControls = { id, dismiss: () => dismiss(id) };
  openIds.add(id);
  const onClosed = () => {
    openIds.delete(id);
    clearToastTimer(id);
    if (actionToastId === id) actionToastId = null;
    options.onDismiss?.();
  };
  sonnerToast.custom(() => <>{render(controls)}</>, {
    id,
    // Timed by `startToastTimer`, which also holds for keyboard focus.
    duration: Infinity,
    dismissible: options.swipeToDismiss ?? false,
    onDismiss: onClosed,
  });
  const duration = options.duration ?? Infinity;
  if (Number.isFinite(duration)) {
    startToastTimer(id, duration, () => dismiss(id));
  } else {
    clearToastTimer(id);
  }
  if (options.announcement) {
    announceToast({
      message: options.announcement,
      action: internals.actionLabel,
    });
  }
  return id;
}

function custom(
  render: (controls: ToastControls) => ReactNode,
  options: CustomToastOptions = {},
): string {
  return showCustom(render, options, {});
}

function show(tone: ToastTone, message: string, options: ToastOptions = {}) {
  const { description, action, announcement, dismissLabel } = options;
  const id = options.id ?? createId();
  const spoken =
    announcement === false
      ? undefined
      : (announcement ??
        (typeof description === "string" && description
          ? `${message}. ${description}`
          : message));
  // One toast with an action at a time: a new one replaces the last, so the
  // stack never holds a row of Undo buttons for someone to tell apart.
  if (action) {
    if (actionToastId !== null && actionToastId !== id) {
      dismiss(actionToastId);
    }
    actionToastId = id;
  } else if (actionToastId === id) {
    actionToastId = null;
  }
  return showCustom(
    ({ dismiss: close }) => (
      <ToastCard
        tone={tone}
        message={message}
        description={description}
        dismissLabel={dismissLabel}
        elevated
        onDismiss={close}
        action={
          action && {
            label: action.label,
            onClick: () => {
              action.onClick();
              if (!action.keepOpen) close();
            },
          }
        }
      />
    ),
    {
      id,
      announcement: spoken,
      swipeToDismiss: options.swipeToDismiss,
      duration: options.duration,
      onDismiss: options.onDismiss,
    },
    { actionLabel: action?.label },
  );
}

/**
 * Shows a loading toast, then replaces it with the result when the promise
 * settles. If the person dismissed it meanwhile, a success stays quiet but
 * an error still shows. Returns the original promise.
 */
function promise<T>(
  work: Promise<T>,
  messages: PromiseToastMessages<T>,
  options: Omit<ToastOptions, "action"> = {},
): Promise<T> {
  // A duration applies to the result; the loading toast waits for it.
  const id = show("loading", messages.loading, {
    ...options,
    duration: undefined,
  });
  work.then(
    (data) => {
      if (!openIds.has(id)) return;
      const text =
        typeof messages.success === "function"
          ? messages.success(data)
          : messages.success;
      show("success", text, { ...options, id });
    },
    (error: unknown) => {
      const text =
        typeof messages.error === "function"
          ? messages.error(error)
          : messages.error;
      show("error", text, openIds.has(id) ? { ...options, id } : options);
    },
  );
  return work;
}

export interface ToastApi {
  info: (message: string, options?: ToastOptions) => string;
  success: (message: string, options?: ToastOptions) => string;
  warning: (message: string, options?: ToastOptions) => string;
  /** Errors stay until dismissed, like every toast without a duration. */
  error: (message: string, options?: ToastOptions) => string;
  /** A spinner toast; replace it by calling another method with its id. */
  loading: (message: string, options?: ToastOptions) => string;
  promise: typeof promise;
  custom: typeof custom;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

/**
 * Toasts, callable from anywhere (stores and services included); `useToast()`
 * returns the same object. Nothing dismisses itself unless given a
 * `duration`: every toast has a Dismiss button, and the Toaster offers Clear
 * All when several are open. Only one toast with an action (Undo) is open at
 * a time; a new one replaces it.
 * Each toast is announced once through `useAnnounce()`; Sonner's own live
 * region is switched off so nothing is read twice. An open modal dialog or
 * drawer reads the same announcement in its own region.
 */
export const toast: ToastApi = {
  info: (message, options) => show("info", message, options),
  success: (message, options) => show("success", message, options),
  warning: (message, options) => show("warning", message, options),
  error: (message, options) => show("error", message, options),
  loading: (message, options) => show("loading", message, options),
  promise,
  custom,
  dismiss,
  dismissAll,
};
