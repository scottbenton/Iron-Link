import { ReactNode, useState } from "react";

import { Select } from "ui/components/Select";
import { ProgressRank } from "ui/game/ProgressTrack";
import { Stack } from "ui/primitives";

import { TrackRoll } from "./TrackRoll";

export interface TrackRollChoice {
  id: string;
  label: string;
  ticks: number;
  rank?: ProgressRank;
}

export interface TrackRollPickerProps<C extends TrackRollChoice> {
  moveName: string;
  /** Names the select: "Connection", "Iron Vow". */
  label: string;
  choices: C[];
  onRoll: (choice: C) => void;
  /**
   * With a single choice, show it without a select, its name beside the
   * boxes. For lists fixed by the move (its legacy tracks), not the game's.
   */
  hideSelectForOne?: boolean;
  /** A control at the end of the roll's row, acting on the chosen track. */
  renderEndAction?: (choice: C) => ReactNode;
}

// Tracks a progress move could roll, picked from a select so a game with
// many open tracks keeps the move short. A lone track is chosen already;
// with more, nothing is until the player picks, so a roll is always for the
// track they meant.
export function TrackRollPicker<C extends TrackRollChoice>(
  props: TrackRollPickerProps<C>,
) {
  const {
    moveName,
    label,
    choices,
    onRoll,
    hideSelectForOne,
    renderEndAction,
  } = props;
  const [selected, setSelected] = useState("");

  if (choices.length === 0) return null;

  const choice =
    choices.length === 1
      ? choices[0]
      : choices.find((option) => option.id === selected);
  const showSelect = choices.length > 1 || !hideSelectForOne;

  return (
    <Stack gap="2">
      {showSelect && (
        <Select
          size="sm"
          label={label}
          options={choices.map((option) => ({
            value: option.id,
            label: option.label,
          }))}
          value={choice?.id ?? null}
          onValueChange={(value) => setSelected(value ?? "")}
        />
      )}
      {choice && (
        <TrackRoll
          moveName={moveName}
          label={choice.label}
          ticks={choice.ticks}
          rank={choice.rank}
          caption={showSelect ? undefined : choice.label}
          onRoll={() => onRoll(choice)}
          endAction={renderEndAction?.(choice)}
        />
      )}
    </Stack>
  );
}
