/**
 * Whether motion is reduced right now, for animations run from
 * JavaScript: `data-motion` on <html> first, then the system's
 * `prefers-reduced-motion`, as the global motion tokens read them.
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
