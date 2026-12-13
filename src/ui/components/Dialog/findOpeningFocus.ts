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

const CONTROL_SELECTOR = [
  FIELD_SELECTOR,
  "button",
  "a[href]",
  "[tabindex]",
].join(", ");

function firstFocusable(container: ParentNode, selector: string) {
  for (const element of container.querySelectorAll<HTMLElement>(selector)) {
    if (element.tabIndex < 0) continue;
    if (element.matches(":disabled, [aria-disabled=true]")) continue;
    if (element.closest("[hidden], [inert], [aria-hidden=true]")) continue;
    return element;
  }
  return null;
}

/**
 * Where a form dialog opens, or null for Base UI's default: its first field,
 * else the first control in its body (`DialogBody`). The header's Close and
 * the actions strip are never chosen, so a stray Enter can't submit.
 */
export function findOpeningFocus(container: HTMLElement | null) {
  if (!container) return null;
  const body = container.querySelector("[data-dialog-body]");
  return (
    firstFocusable(container, FIELD_SELECTOR) ??
    (body && firstFocusable(body, CONTROL_SELECTOR))
  );
}
