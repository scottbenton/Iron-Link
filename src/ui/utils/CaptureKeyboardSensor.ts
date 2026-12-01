import { KeyboardSensor, type KeyboardSensorProps } from "@dnd-kit/core";

// The keydown listeners dnd-kit's keyboard sensor keeps on the document while
// a keyboard drag is under way, added in the capture phase instead.
class CaptureListeners {
  private listeners: [string, EventListener][] = [];

  constructor(private target: EventTarget | null) {}

  add(eventName: string, handler: EventListener) {
    this.target?.addEventListener(eventName, handler, true);
    this.listeners.push([eventName, handler]);
  }

  removeAll() {
    this.listeners.forEach(([eventName, handler]) =>
      this.target?.removeEventListener(eventName, handler, true),
    );
    this.listeners = [];
  }
}

/**
 * dnd-kit's keyboard sensor, hearing the arrow keys inside a dialog. Sortable
 * lists get it through `useSortableSensors`. It
 * listens for them on the document, but a Base UI dialog stops arrow keys
 * from bubbling past its popup, so a keyboard drag in a dialog could be
 * picked up and dropped but never moved. This reads them on the way down.
 *
 * It swaps the sensor's `listeners` field, which is private in dnd-kit's
 * types (checked against @dnd-kit/core 6): the sensor adds its keydown
 * listener there a tick after it starts and removes it on drop or cancel.
 */
export class CaptureKeyboardSensor extends KeyboardSensor {
  constructor(props: KeyboardSensorProps) {
    super(props);
    const target = props.event.target;
    (this as unknown as { listeners: CaptureListeners }).listeners =
      new CaptureListeners(
        target instanceof Node ? (target.ownerDocument ?? null) : null,
      );
  }
}
