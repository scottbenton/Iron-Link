import { Extension } from "@tiptap/react";

import { focusEditorText } from "./editorText";

/**
 * Escape leaves the text for the box around it, since Tab indents inside a
 * list and so can't. Below the mention list's priority, so an open list
 * takes the first Escape and closes.
 */
export const LeaveEditorExtension = Extension.create({
  name: "leaveEditor",
  priority: 50,
  addKeyboardShortcuts() {
    return {
      Escape: ({ editor }) => focusEditorText(editor),
    };
  },
});
