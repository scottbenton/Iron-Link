import { FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";

import { css } from "styled-system/css";

import { Button } from "../../components/Button";
import { Checkbox } from "../../components/Checkbox";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogHeader,
} from "../../components/Dialog";
import { RadioCard, RadioCardGroup } from "../../components/RadioCard";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { TextField } from "../../components/TextField";
import { Clock } from "../Clock";
import { ProgressRank, getRankLabels, ticksPerMark } from "../ProgressTrack";
import {
  TracksPanelStrings,
  getDefaultTracksPanelStrings,
} from "./tracksPanelStrings";
import type { TrackItem, TrackType } from "./tracksPanelTypes";

const ranks: ProgressRank[] = [
  "troublesome",
  "dangerous",
  "formidable",
  "extreme",
  "epic",
];
const DEFAULT_SEGMENTS = 6;

// The clock under each count, like the app's own segment picker.
const clockPictureStyles = css({
  display: "flex",
  justifyContent: "center",
  paddingBlockStart: "1",
});

export interface TrackDialogValues {
  label: string;
  description: string;
  /** Progress tracks. */
  rank?: ProgressRank;
  /** Editing a progress track whose rank changed: start it again. */
  resetProgress?: boolean;
  /** Clocks, and new hybrid tracks. */
  segments?: number;
}

export interface TrackDialogProps {
  open: boolean;
  onClose: () => void;
  /** What it adds, or the type of `track` when editing. */
  type: TrackType;
  /** The track or clock to edit. Adds a new one without it. */
  track?: TrackItem;
  /** Called with the form's values; close the dialog when saved. */
  onSave: (values: TrackDialogValues) => void;
  /** While saving: the main button shows a spinner. */
  saving?: boolean;
  rankLabels?: Partial<Record<ProgressRank, string>>;
  strings?: Partial<TracksPanelStrings>;
}

/**
 * Adds or edits a track or clock: a title, a description, then the rank
 * (with how much a mark adds), the clock's segments, or both for a new
 * hybrid track whose clock comes in several sizes. Changing an existing track's rank offers to reset its progress.
 * Remount it (a `key`) to start a fresh form.
 */
export function TrackDialog(props: TrackDialogProps) {
  const {
    open,
    onClose,
    type,
    track,
    onSave,
    saving,
    rankLabels: rankLabelsProp,
    strings: stringsProp,
  } = props;
  const { t } = useTranslation();
  const strings = { ...getDefaultTracksPanelStrings(t), ...stringsProp };
  const rankLabels = { ...getRankLabels(t), ...rankLabelsProp };
  const isClock = type.kind === "clock";
  const savedSegments = track?.kind === "clock" ? track.segments : undefined;
  const segmentChoices = [
    ...new Set([
      ...(type.segmentOptions ?? []),
      ...(savedSegments ? [savedSegments] : []),
    ]),
  ].sort((a, b) => a - b);
  const choosesSegments =
    isClock || (type.kind === "hybrid" && !track && segmentChoices.length > 1);
  const initialRank = track && track.kind !== "clock" ? track.rank : undefined;

  const [label, setLabel] = useState(track?.label ?? "");
  const [description, setDescription] = useState(track?.description ?? "");
  const [rank, setRank] = useState<ProgressRank>(initialRank ?? "dangerous");
  const [resetProgress, setResetProgress] = useState(false);
  const [segments, setSegments] = useState(
    String(
      savedSegments ??
        (segmentChoices.includes(DEFAULT_SEGMENTS)
          ? DEFAULT_SEGMENTS
          : (segmentChoices[0] ?? DEFAULT_SEGMENTS)),
    ),
  );
  const [showErrors, setShowErrors] = useState(false);
  const titleError = showErrors && !label.trim();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!label.trim()) {
      setShowErrors(true);
      event.currentTarget.querySelector("input")?.focus();
      return;
    }
    onSave(
      isClock
        ? {
            label: label.trim(),
            description: description.trim(),
            segments: Number(segments),
          }
        : {
            label: label.trim(),
            description: description.trim(),
            rank,
            segments:
              type.kind === "hybrid" && !track ? Number(segments) : undefined,
            resetProgress:
              !!track && rank !== initialRank ? resetProgress : undefined,
          },
    );
  };

  return (
    <Dialog open={open} onClose={onClose} onSubmit={handleSubmit} size="sm">
      <DialogHeader
        title={
          track
            ? strings.dialogEditTitle(type.label)
            : strings.dialogAddTitle(type.label)
        }
      />
      <DialogBody>
        <TextField
          label={strings.dialogTitleField}
          required
          value={label}
          onValueChange={setLabel}
          error={titleError ? strings.dialogTitleRequired : undefined}
        />
        <TextArea
          label={strings.dialogDescriptionField}
          value={description}
          onValueChange={setDescription}
          minRows={2}
        />
        {choosesSegments && (
          <RadioCardGroup<string>
            label={strings.dialogSegmentsField}
            value={segments}
            onValueChange={setSegments}
            minCardWidth="72px"
          >
            {segmentChoices.map((choice) => (
              <RadioCard
                key={choice}
                value={String(choice)}
                title={String(choice)}
                size="sm"
              >
                <span className={clockPictureStyles} aria-hidden>
                  <Clock
                    label={String(choice)}
                    segments={choice}
                    value={0}
                    size="sm"
                    hideLabel
                  />
                </span>
              </RadioCard>
            ))}
          </RadioCardGroup>
        )}
        {!isClock && (
          <>
            <Select<ProgressRank>
              label={strings.dialogRankField}
              value={rank}
              onValueChange={(value) => value && setRank(value)}
              options={ranks.map((value) => ({
                value,
                label: rankLabels[value],
                description: strings.dialogRankDescription(ticksPerMark[value]),
              }))}
            />
            {track && rank !== initialRank && (
              <Checkbox
                label={strings.dialogResetProgress}
                description={strings.dialogResetProgressHint}
                checked={resetProgress}
                onCheckedChange={setResetProgress}
              />
            )}
          </>
        )}
      </DialogBody>
      <DialogActions>
        <DialogClose
          render={
            <Button type="button" disabled={saving}>
              {strings.dialogCancel}
            </Button>
          }
        />
        <Button type="submit" variant="primary" loading={saving}>
          {track ? strings.dialogSave : strings.dialogAddTitle(type.label)}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
