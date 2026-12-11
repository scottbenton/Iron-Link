// Anything a person types into or chooses with. Base UI's checkboxes,
// radios and selects are role-bearing elements beside hidden inputs, which
// the tabIndex check below skips.
const FIELD_SELECTOR = [
  "input:not([type=hidden])",
  "textarea",
  "select",
  "[contenteditable=true]",
  "[role=textbox]",
  "[role=combobox]",
  "[role=spinbutton]",
  "[role=slider]",
  "[role=checkbox]",
  "[role=switch]",
  "[role=radio]",
].join(", ");

/**
 * The first field in `container` that can take focus, or null. A form
 * dialog opens on it, rather than on the header's Close button.
 */
export function findFirstField(container: HTMLElement | null) {
  if (!container) return null;
  for (const element of container.querySelectorAll<HTMLElement>(
    FIELD_SELECTOR,
  )) {
    if (element.tabIndex < 0) continue;
    if (element.matches(":disabled, [aria-disabled=true]")) continue;
    if (element.closest("[hidden], [inert], [aria-hidden=true]")) continue;
    return element;
  }
  return null;
}
