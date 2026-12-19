import {
  KeyboardCode,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";

import { CaptureKeyboardSensor } from "../utils/CaptureKeyboardSensor";

/**
 * The sensors for a dnd-kit sortable list: a pointer drag that starts after
 * 6px, so a press on a row still clicks it, and a keyboard drag (Space to
 * lift, arrows to move, Space or Enter to drop) that works inside a dialog
 * too. Enter doesn't lift, so it can click the handle and open its Move menu.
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
      keyboardCodes: KEYBOARD_CODES,
    }),
  );
}

const KEYBOARD_CODES = {
  start: [KeyboardCode.Space],
  cancel: [KeyboardCode.Esc],
  end: [KeyboardCode.Space, KeyboardCode.Enter, KeyboardCode.Tab],
};
