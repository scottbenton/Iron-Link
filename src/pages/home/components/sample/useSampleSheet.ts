import { useState } from "react";
import { useTranslation } from "react-i18next";

import { TICKS_PER_BOX } from "ui/game/ProgressTrack";
import { RollData } from "ui/game/RollCard";
import type { StatGridStat } from "ui/game/StatCard";

import { useRollStatAndAddToLog } from "pages/games/hooks/useRollStatAndAddToLog";

import { toRollData } from "lib/rollSummary.lib";

export type SampleMeterKey = "health" | "spirit" | "supply";

// Rolls need a momentum; the sample character's is not on the page.
const SAMPLE_MOMENTUM = 2;

/**
 * The sample character the page plays: an Ironsworn character part way
 * into a vow. Their stats and meters roll through the app's own stat roll,
 * which also announces the result, and the latest roll is kept to show.
 * Nothing is saved.
 */
export function useSampleSheet() {
  const { t } = useTranslation();
  const rollStat = useRollStatAndAddToLog();

  const stats: StatGridStat[] = [
    { key: "edge", name: t("home.demo.stat-edge", "Edge"), value: 2 },
    { key: "heart", name: t("home.demo.stat-heart", "Heart"), value: 1 },
    { key: "iron", name: t("home.demo.stat-iron", "Iron"), value: 3 },
    { key: "shadow", name: t("home.demo.stat-shadow", "Shadow"), value: 1 },
    { key: "wits", name: t("home.demo.stat-wits", "Wits"), value: 2 },
  ];
  const meterLabels: Record<SampleMeterKey, string> = {
    health: t("home.demo.meter-health", "Health"),
    spirit: t("home.demo.meter-spirit", "Spirit"),
    supply: t("home.demo.meter-supply", "Supply"),
  };

  const [meters, setMeters] = useState<Record<SampleMeterKey, number>>({
    health: 4,
    spirit: 5,
    supply: 3,
  });
  const [vowTicks, setVowTicks] = useState(12);
  // On the page before the first roll: Iron 3 + 5 beats both challenge dice.
  const [latestRoll, setLatestRoll] = useState<RollData>(() => ({
    kind: "action",
    statName: t("home.demo.stat-iron", "Iron"),
    statValue: 3,
    actionDie: 5,
    actionScore: 8,
    challengeDice: [3, 6],
    outcome: "strongHit",
  }));

  return {
    name: t("home.demo.character-name", "Morien Varr"),
    stats,
    meterLabels,
    meters,
    setMeter: (key: SampleMeterKey, value: number) =>
      setMeters((current) => ({ ...current, [key]: value })),
    vow: {
      label: t("home.demo.vow-label", "Find the lost caravan"),
      description: t(
        "home.demo.vow-description",
        "Sworn to Asha of Hollowmere.",
      ),
      rank: {
        key: "formidable",
        label: t("home.demo.vow-rank", "Formidable"),
        ticks: TICKS_PER_BOX,
      },
      ticks: vowTicks,
      setTicks: setVowTicks,
    },
    latestRoll,
    /** Rolls a stat or meter. Returns the action die, for the card's die. */
    rollStat: (key: string, label: string, value: number) => {
      const roll = rollStat({
        statId: key,
        statLabel: label,
        statModifier: value,
        momentum: SAMPLE_MOMENTUM,
        hideSnackbar: true,
      });
      setLatestRoll(toRollData(roll, {}));
      return roll.action;
    },
  };
}

export type SampleSheet = ReturnType<typeof useSampleSheet>;
