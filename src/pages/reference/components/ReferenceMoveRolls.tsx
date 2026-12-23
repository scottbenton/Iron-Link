import { Datasworn } from "@datasworn-community/core";
import { useId, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { create } from "zustand";

import { Surface } from "ui/components/Surface";
import { Text } from "ui/components/Text";
import { AddsControl, ConditionMeter } from "ui/game/ConditionMeter";
import { StatCard } from "ui/game/StatCard";
import { capitalize } from "ui/game/shared";
import { Box, Stack } from "ui/primitives";

import { useRollStatAndAddToLog } from "pages/games/hooks/useRollStatAndAddToLog";

import {
  useConditionMeterRules,
  useSpecialTrackRules,
  useStatRules,
} from "stores/dataswornTree.store";

import { MAX_PROGRESS_SCORE } from "lib/progressTrack.lib";

import { getReferenceRollOptions } from "../data/referenceRollOptions";
import { useRollReferenceProgress } from "../hooks/useRollReferenceProgress";

// The values set for each stat, meter and progress score, kept for the
// session so rolling one move and then another doesn't mean setting Wits
// twice. Not persisted.
const useReferenceRollValues = create<{
  values: Record<string, number>;
  setValue: (key: string, value: number) => void;
}>()((set) => ({
  values: {},
  setValue: (key, value) =>
    set((state) => ({ values: { ...state.values, [key]: value } })),
}));

const PROGRESS_KEY = "progress";
const SPECIAL_TRACK_KEY_PREFIX = "special_track:";
const MAX_STAT_VALUE = 10;

export interface ReferenceMoveRollsProps {
  move: Datasworn.AnyMove;
}

export function ReferenceMoveRolls(props: ReferenceMoveRollsProps) {
  const { move } = props;
  const { t } = useTranslation();
  const headingId = useId();

  const statRules = useStatRules();
  const conditionMeterRules = useConditionMeterRules();
  const specialTrackRules = useSpecialTrackRules();

  const rollOptions = useMemo(
    () =>
      getReferenceRollOptions(
        move,
        statRules,
        conditionMeterRules,
        specialTrackRules,
      ),
    [move, statRules, conditionMeterRules, specialTrackRules],
  );

  const values = useReferenceRollValues((state) => state.values);
  const setValue = useReferenceRollValues((state) => state.setValue);

  const [adds, setAdds] = useState(0);

  const rollStat = useRollStatAndAddToLog();
  const rollProgress = useRollReferenceProgress();

  if (rollOptions.kind === "none") return null;

  let content: React.ReactNode = null;

  if (rollOptions.kind === "action") {
    // The same boxes as a character's sheet: set a value with - and +, then
    // press it to roll.
    content = (
      <Box display="flex" flexWrap="wrap" alignItems="start" gap="2">
        {rollOptions.options.map((option) => {
          const value =
            option.fixedValue ?? values[option.key] ?? option.defaultValue;
          const roll = () => {
            const result = rollStat({
              statId: option.statId,
              statLabel: option.label,
              statModifier: value,
              adds,
              moveId: move._id,
              momentum: 0,
            });
            setAdds(0);
            return result.action;
          };
          const label = capitalize(option.label);
          return option.fixedValue !== undefined ? (
            <StatCard
              key={option.key}
              name={label}
              value={value}
              adds={adds}
              onRoll={roll}
            />
          ) : (
            <ConditionMeter
              key={option.key}
              label={label}
              value={value}
              min={0}
              max={MAX_STAT_VALUE}
              adds={adds}
              onChange={(next) => setValue(option.key, next)}
              onRoll={roll}
            />
          );
        })}
        <AddsControl
          label={t("character.character-sidebar.adds", "Adds")}
          value={adds}
          onChange={setAdds}
        />
      </Box>
    );
  } else {
    const tracks =
      rollOptions.kind === "special_track"
        ? rollOptions.tracks.map((track) => ({
            key: `${SPECIAL_TRACK_KEY_PREFIX}${track.key}`,
            label: track.label,
            specialTrack: track,
          }))
        : [
            {
              key: PROGRESS_KEY,
              label: t("reference.roll.progress", "Progress"),
              specialTrack: undefined,
            },
          ];

    content = (
      <Box display="flex" flexWrap="wrap" alignItems="start" gap="2">
        {tracks.map((track) => {
          const score = values[track.key] ?? 0;
          return (
            <ConditionMeter
              key={track.key}
              label={capitalize(track.label)}
              value={score}
              min={0}
              max={MAX_PROGRESS_SCORE}
              formatValue={String}
              onChange={(next) => setValue(track.key, next)}
              onRoll={() => {
                rollProgress({
                  moveId: move._id,
                  moveName: move.name,
                  progressScore: score,
                  trackType:
                    rollOptions.kind === "progress"
                      ? rollOptions.trackType
                      : undefined,
                  specialTrack: track.specialTrack,
                });
              }}
            />
          );
        })}
      </Box>
    );
  }

  return (
    <Surface
      render={<section />}
      aria-labelledby={headingId}
      tone="flat"
      radius="lg"
      padding="md"
      css={{ marginBottom: "4" }}
    >
      <Stack gap="3">
        <Stack gap="1">
          <Text id={headingId} variant="h4" as="h3">
            {t("reference.roll.heading", "Roll this move")}
          </Text>
          <Text variant="bodySm" color="muted">
            {rollOptions.kind === "action"
              ? t(
                  "reference.roll.action-help",
                  "Set your character's values with − and +, then press one to roll. Nothing is saved.",
                )
              : t(
                  "reference.roll.progress-help",
                  "Set your progress score with − and +, then press it to roll against the challenge dice. Nothing is saved.",
                )}
          </Text>
        </Stack>
        {content}
      </Stack>
    </Surface>
  );
}
