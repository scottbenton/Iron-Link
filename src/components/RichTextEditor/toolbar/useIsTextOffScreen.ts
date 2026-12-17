import { Editor } from "@tiptap/react";
import { useEffect, useState } from "react";

import { getEditorTextBox } from "../editorText";

// Whether `editor`'s whole text is scrolled off screen, watched only while
// `active`.
export function useIsTextOffScreen(editor: Editor, active: boolean): boolean {
  const [offScreen, setOffScreen] = useState(false);
  const box = active ? getEditorTextBox(editor) : null;

  useEffect(() => {
    if (!box || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      const latest = entries.at(-1);
      if (latest) setOffScreen(!latest.isIntersecting);
    });
    observer.observe(box);
    return () => {
      observer.disconnect();
      setOffScreen(false);
    };
  }, [box]);

  return offScreen;
}
