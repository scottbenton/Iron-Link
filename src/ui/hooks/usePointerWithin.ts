import { useEffect, useState } from "react";

/**
 * Whether the pointer is over `ref`'s element or anything inside it. Read
 * from the document, so content removed from under the pointer, or a
 * fixed-position child outside the element's box, still counts. A touch
 * counts only while the finger is down.
 */
export function usePointerWithin(ref: { current: HTMLElement | null }) {
  const [pointerWithin, setPointerWithin] = useState(false);
  useEffect(() => {
    const onPointerOver = (event: PointerEvent) => {
      const element = ref.current;
      setPointerWithin(
        !!element &&
          event.target instanceof Node &&
          element.contains(event.target),
      );
    };
    // Leaving the window, or lifting a finger, moves the pointer to nothing.
    const onPointerOut = (event: PointerEvent) => {
      if (event.relatedTarget === null) setPointerWithin(false);
    };
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("pointerout", onPointerOut, { passive: true });
    return () => {
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
    };
  }, [ref]);
  return pointerWithin;
}
