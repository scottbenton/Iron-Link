import { Datasworn } from "@datasworn-community/core";
import { useCallback } from "react";

import { ProgressTrack } from "ui/game/ProgressTrack";
import { capitalize } from "ui/game/shared";

import { useDebouncedSync } from "hooks/useDebouncedSync";

import { getExperiencePerBox, rollsOver } from "lib/specialTracks.lib";

interface SpecialTrackProps {
  trackKey: string;
  rule: Datasworn.SpecialTrackRule;
  /** From `getSpecialTrackTicks`: past 40 on a legacy that has filled. */
  ticks: number;
  /** Saves a change. Without it the track is read-only. */
  onChange?: (key: string, ticks: number) => void;
}

// One special track, saved after a pause so several marks are one save.
export function SpecialTrack(props: SpecialTrackProps) {
  const { trackKey, rule, ticks, onChange } = props;

  const persist = useCallback(
    (next: number) => onChange?.(trackKey, next),
    [trackKey, onChange],
  );
  const [value, setValue] = useDebouncedSync(persist, ticks);

  return (
    <ProgressTrack
      label={capitalize(rule.label)}
      ticks={value}
      legacy={rollsOver(rule)}
      experiencePerBox={getExperiencePerBox(value, rule)}
      onChange={onChange ? setValue : undefined}
    />
  );
}
