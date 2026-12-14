import { css } from "styled-system/css";

// An EditingToolbar marks itself with `data-editing-toolbar-pinned` while it
// is pinned, which only happens on phones, and with
// `data-editing-toolbar-keyboard` while an on-screen keyboard is up beside it.

/**
 * For a bar that sticks to the top of the page: it stops sticking while an
 * EditingToolbar is pinned, so with the keyboard up the pinned toolbar is
 * the only bar over the text. The bar keeps its place in the page and
 * scrolls away with it, so nothing on the page moves.
 */
export const unstickWhileEditing = css({
  "body:has([data-editing-toolbar-pinned]) &": { position: "static" },
});

/**
 * For a bar along the bottom of the screen: it hides while the keyboard is up
 * for a pinned EditingToolbar, since the keyboard takes that edge, and comes
 * back as soon as the keyboard goes, however it goes.
 */
export const hideWhileKeyboardOpen = css({
  "body:has([data-editing-toolbar-pinned][data-editing-toolbar-keyboard]) &": {
    display: "none",
  },
});
