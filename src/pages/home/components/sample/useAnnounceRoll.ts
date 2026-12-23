import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { RollData, getRollSummary } from "ui/game/RollCard";

import { useSetAnnouncement } from "stores/appState.store";

/** Announces a roll the page made itself, in the words its card shows. */
export function useAnnounceRoll() {
  const { t } = useTranslation();
  const announce = useSetAnnouncement();
  return useCallback(
    (roll: RollData) =>
      announce(
        t("datasworn.a11y.rolled", "Rolled {{summary}}", {
          summary: getRollSummary(roll, t),
        }),
      ),
    [announce, t],
  );
}
