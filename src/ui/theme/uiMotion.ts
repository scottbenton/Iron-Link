/**
 * How much the interface moves. `system` follows the device's
 * `prefers-reduced-motion`; `reduced` and `full` override it either way.
 */
export type UIMotionPreference = "system" | "reduced" | "full";

/**
 * Writes the motion preference where the library reads it: `data-motion`
 * on <html>, read by the `_reducedMotion` condition, the global motion
 * tokens and `prefersReducedMotion`. `system` removes the attribute.
 */
export function applyUIMotion(
  preference: UIMotionPreference,
  element: HTMLElement = document.documentElement,
) {
  if (preference === "system") {
    delete element.dataset.motion;
  } else {
    element.dataset.motion = preference;
  }
}

/**
 * Whether motion is reduced right now, for animations run from
 * JavaScript: the `data-motion` setting first, then the system's.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  const mode = document.documentElement.dataset.motion;
  if (mode === "reduced") return true;
  if (mode === "full") return false;
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  );
}
