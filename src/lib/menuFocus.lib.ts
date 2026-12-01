/**
 * MUI's Menu focuses its first item only when that item is one of the Menu's
 * own children. A menu whose items come from a component (CharacterMenuItems,
 * GameSettingsMenuItems) opens with nothing focused inside the list, so the
 * arrow keys do nothing and a screen reader announces nothing.
 *
 * Pass this to such a Menu as
 * `slotProps={{ transition: { onEntering: focusFirstMenuItem } }}`.
 * It leaves focus alone when MUI already put it on an item.
 */
export function focusFirstMenuItem(popover: HTMLElement) {
  const active = popover.ownerDocument.activeElement;
  if (
    active instanceof HTMLElement &&
    popover.contains(active) &&
    active.getAttribute("role")?.startsWith("menuitem")
  ) {
    return;
  }
  popover
    .querySelector<HTMLElement>(
      '[role^="menuitem"]:not([aria-disabled="true"])',
    )
    ?.focus();
}
