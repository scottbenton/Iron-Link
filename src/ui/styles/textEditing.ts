import type { SystemStyleObject } from "styled-system/types";

/**
 * For a box that scrolls, or is sized to fit the screen, between a phone's
 * AppShell and a long text editor. While the text is edited the box takes its
 * content's height, so the shell is the only thing that scrolls and an
 * EditingToolbar inside the box sticks to the shell. Pass it as the box's
 * `css`.
 */
export const flowsWhileTextEditing = {
  _textEditing: {
    overflow: "visible",
    flexShrink: 0,
    height: "auto",
    minHeight: "auto",
  },
} satisfies SystemStyleObject;
