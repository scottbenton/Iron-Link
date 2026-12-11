import { useTranslation } from "react-i18next";

import { Radio, RadioGroup } from "ui/components/RadioGroup";

import {
  MotionPreference,
  useAccessibilityState,
} from "stores/accessibility.store";

/**
 * How much the app moves: the device's own setting, or reduced or full
 * motion whatever the device says.
 */
export function MotionSetting() {
  const { t } = useTranslation();
  const motion = useAccessibilityState((store) => store.motion);
  const setMotion = useAccessibilityState((store) => store.setMotion);

  return (
    <RadioGroup<MotionPreference>
      label={t("a11y.motion.label", "Motion")}
      value={motion}
      onValueChange={setMotion}
    >
      <Radio
        value="system"
        label={t("a11y.motion.system", "System")}
        description={t(
          "a11y.motion.system-description",
          "Follow this device's reduced motion setting.",
        )}
      />
      <Radio
        value="reduced"
        label={t("a11y.motion.reduced", "Reduced")}
        description={t(
          "a11y.motion.reduced-description",
          "Stop spinning rings and sliding or growing animations.",
        )}
      />
      <Radio
        value="full"
        label={t("a11y.motion.full", "Full")}
        description={t(
          "a11y.motion.full-description",
          "Play every animation, whatever this device's setting.",
        )}
      />
    </RadioGroup>
  );
}
