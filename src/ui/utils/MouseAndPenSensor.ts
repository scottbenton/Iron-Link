import { PointerSensor } from "@dnd-kit/core";

/**
 * dnd-kit's pointer sensor for a mouse or pen only, for a strip where a
 * swipe on a touch screen scrolls rather than drags.
 */
export class MouseAndPenSensor extends PointerSensor {
  static activators = [
    {
      eventName: "onPointerDown" as const,
      handler: (
        event: React.PointerEvent,
        options: Parameters<(typeof PointerSensor.activators)[0]["handler"]>[1],
      ) =>
        event.nativeEvent.pointerType !== "touch" &&
        PointerSensor.activators[0].handler(event, options),
    },
  ];
}
