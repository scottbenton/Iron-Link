import { useId, useLayoutEffect, useSyncExternalStore } from "react";

// The shared-store regions of open modals, oldest first.
const modalRegions: string[] = [];
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Whether this live region is the one that reads the shared announcement
 * store now. Every open modal renders a region, since a modal makes the page
 * inert, but screen readers still hear every live region on the page; so
 * only the newest modal's region speaks, or the page's when no modal is
 * open, and each announcement is read once.
 */
export function useIsTopLiveRegion(layer: "page" | "modal") {
  const id = useId();
  useLayoutEffect(() => {
    if (layer !== "modal") return;
    modalRegions.push(id);
    notify();
    return () => {
      modalRegions.splice(modalRegions.indexOf(id), 1);
      notify();
    };
  }, [id, layer]);
  return useSyncExternalStore(
    subscribe,
    () =>
      layer === "modal"
        ? modalRegions[modalRegions.length - 1] === id
        : modalRegions.length === 0,
    () => layer === "page",
  );
}
