const COMBOBOX_ATTRIBUTES = [
  "aria-expanded",
  "aria-controls",
  "aria-autocomplete",
  "aria-activedescendant",
] as const;

/**
 * Makes the editor's text the combobox for an open mention list: it says the
 * list is open, which list it controls, and which option is highlighted.
 * With null, takes all of that off again, so a closed list leaves nothing
 * behind. ProseMirror ignores attribute changes on its own root.
 */
export function setMentionComboboxAttributes(
  dom: HTMLElement,
  open: { listboxId: string; activeId: string } | null,
) {
  if (!open) {
    COMBOBOX_ATTRIBUTES.forEach((name) => dom.removeAttribute(name));
    return;
  }
  dom.setAttribute("aria-expanded", "true");
  dom.setAttribute("aria-controls", open.listboxId);
  dom.setAttribute("aria-autocomplete", "list");
  dom.setAttribute("aria-activedescendant", open.activeId);
}
