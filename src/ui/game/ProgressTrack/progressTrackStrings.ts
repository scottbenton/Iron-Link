import type { TFunction } from "i18next";

import { ProgressTextStrings, describeMark, getProgressText } from "./progress";

export interface ProgressTrackStrings extends ProgressTextStrings {
  /** The plus button's name: "Mark progress on Recover the Hollow Crown". */
  markLabel: (label: string) => string;
  /** The minus button's name: "Remove progress from Recover the Hollow Crown". */
  eraseLabel: (label: string) => string;
  completedLabel: string;
  legacyLabel: string;
  /** The 10 box's name: "Quests 10 box". */
  tenBoxLabel: (label: string) => string;
  /** What a full box earns: "2 XP per box". */
  experiencePerBox: (experience: number) => string;
  /** "Marked the 10 box of Quests. It is now at 0 of 10 boxes filled" */
  filled: (label: string, valueText: string) => string;
  /** "Cleared the 10 box of Quests. It is now at 9 of 10 boxes filled" */
  tenBoxCleared: (label: string, valueText: string) => string;
  /** What a mark adds, such as "2 boxes per mark". */
  markDescription: (ticks: number) => string;
  /** "Updated Recover the Hollow Crown to 3 of 10 boxes filled" */
  updated: (label: string, valueText: string) => string;
}

export function getDefaultProgressTrackStrings(
  t: TFunction,
): ProgressTrackStrings {
  return {
    ...getProgressText(t),
    markLabel: (label) =>
      t("ui.progress-track.mark", "Mark progress on {{label}}", { label }),
    eraseLabel: (label) =>
      t("ui.progress-track.erase", "Remove progress from {{label}}", { label }),
    completedLabel: t("ui.progress-track.completed", "Completed"),
    legacyLabel: t("ui.progress-track.legacy", "Legacy"),
    tenBoxLabel: (label) =>
      t("ui.progress-track.ten-box", "{{label}} 10 box", { label }),
    experiencePerBox: (experience) =>
      t("ui.progress-track.experience-per-box", "{{experience}} XP per box", {
        experience,
      }),
    filled: (label, text) =>
      t(
        "ui.progress-track.filled",
        "Marked the 10 box of {{label}}. It is now at {{text}}",
        { label, text },
      ),
    tenBoxCleared: (label, text) =>
      t(
        "ui.progress-track.ten-box-cleared",
        "Cleared the 10 box of {{label}}. It is now at {{text}}",
        { label, text },
      ),
    markDescription: (ticks) => describeMark(t, ticks),
    updated: (label, text) =>
      t("ui.progress-track.updated", "Updated {{label}} to {{text}}", {
        label,
        text,
      }),
  };
}
