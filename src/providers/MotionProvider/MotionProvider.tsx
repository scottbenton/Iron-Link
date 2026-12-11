import { MotionConfig } from "motion/react";
import { PropsWithChildren, useLayoutEffect } from "react";

import { applyUIMotion } from "ui/theme/uiMotion";

import {
  MotionPreference,
  useAccessibilityState,
} from "stores/accessibility.store";

// Motion's own names for the same three choices.
const motionConfigValues = {
  system: "user",
  reduced: "always",
  full: "never",
} as const satisfies Record<MotionPreference, string>;

/**
 * Applies the Motion setting from Accessibility Settings: `data-motion` on
 * <html> for the UI library's styles, and Motion's `MotionConfig` for the
 * animations it runs (the second screen). Under reduced motion, Motion
 * keeps fades and drops movement.
 */
export function MotionProvider(props: PropsWithChildren) {
  const { children } = props;
  const motion = useAccessibilityState((store) => store.motion);

  useLayoutEffect(() => {
    applyUIMotion(motion);
  }, [motion]);

  return (
    <MotionConfig reducedMotion={motionConfigValues[motion]}>
      {children}
    </MotionConfig>
  );
}
