import { useSensor, useSensors } from "@dnd-kit/core";

import { MouseAndPenSensor } from "../utils/MouseAndPenSensor";

/**
 * Sensors for a sortable strip that a mouse or pen drags after 6px, so a
 * click still clicks. No keyboard or touch drag: give those a Move menu.
 */
export function usePointerSortableSensors() {
  return useSensors(
    useSensor(MouseAndPenSensor, { activationConstraint: { distance: 6 } }),
  );
}
