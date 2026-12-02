import { PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";

import { CaptureKeyboardSensor } from "../utils/CaptureKeyboardSensor";

/**
 * The sensors for a dnd-kit sortable list: a pointer drag that starts after
 * 6px, so a press on a row still clicks it, and a keyboard drag (Space to
 * lift, arrows to move) that works inside a dialog too.
 *
 * ```tsx
 * <DndContext sensors={useSortableSensors()} ...>
 * ```
 */
export function useSortableSensors() {
  return useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(CaptureKeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
}
