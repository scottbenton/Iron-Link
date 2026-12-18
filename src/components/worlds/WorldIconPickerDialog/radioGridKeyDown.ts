import type { KeyboardEvent } from "react";

import { getGridNeighbourIndex } from "./iconGridNavigation";

const NAVIGATION_KEYS = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
]);

/**
 * Arrow keys, Home and End in a radio group laid out as a wrapping grid:
 * moves focus to the radio that way and returns its `data-value`, for the
 * group to choose. Undefined for other keys or where there is nothing that
 * way.
 */
export function moveInRadioGrid(
  event: KeyboardEvent<HTMLElement>,
): string | undefined {
  if (!NAVIGATION_KEYS.has(event.key)) return undefined;
  if (event.altKey || event.ctrlKey || event.metaKey) return undefined;
  const radios = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]'),
  );
  const index = radios.indexOf(event.target as HTMLElement);
  if (index < 0) return undefined;
  event.preventDefault();
  const next = getGridNeighbourIndex(
    radios.map((radio) => radio.getBoundingClientRect()),
    index,
    event.key,
  );
  const target = next === undefined ? undefined : radios[next];
  if (!target?.dataset.value) return undefined;
  target.focus();
  return target.dataset.value;
}
