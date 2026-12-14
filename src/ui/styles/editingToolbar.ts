import { css } from "styled-system/css";

/**
 * Hides page chrome (the top bar, tab strips, breadcrumbs) while an
 * EditingToolbar is pinned, so on a phone with the keyboard up the pinned
 * toolbar is the only bar above the text. The toolbar marks itself with
 * `data-editing-toolbar-pinned`, which only happens on phones.
 */
export const hideWhileEditing = css({
  "body:has([data-editing-toolbar-pinned]) &": { display: "none" },
});
