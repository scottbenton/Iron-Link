import { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Text } from "ui/components/Text";
import {
  MAX_TICKS,
  ProgressBoxes,
  ProgressRank,
  getDefaultProgressTrackStrings,
  getProgressValueText,
  getRankLabels,
} from "ui/game/ProgressTrack";
import { RollButton } from "ui/game/RollButton";
import { Box, Flex, Stack } from "ui/primitives";

export interface TrackRollProps {
  moveName: string;
  /** The track's name, which the picker above it already shows. */
  label: string;
  ticks: number;
  /** Shown beside the boxes, as is the caption. */
  rank?: ProgressRank;
  /** Beside the boxes where nothing above names the track, or the rank. */
  caption?: string;
  onRoll: () => void;
  /** At the end of the roll's row, such as a connection's Bonded checkbox. */
  endAction?: ReactNode;
}

// The track a progress move rolls: its boxes with the rank beside them, then
// the roll, with room at the row's end for a control acting on the same
// track. The picker above names the track, so it carries no title of its own.
export function TrackRoll(props: TrackRollProps) {
  const { moveName, label, ticks, rank, caption, onRoll, endAction } = props;
  const { t } = useTranslation();
  const valueText = getProgressValueText(
    ticks,
    getDefaultProgressTrackStrings(t),
  );
  const shownCaption = caption ?? (rank ? getRankLabels(t)[rank] : undefined);

  return (
    <Stack gap="2" minWidth={0}>
      <Flex wrap="wrap" align="center" columnGap="3" rowGap="1">
        <Box
          flex="1 1 220px"
          minWidth={0}
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={MAX_TICKS}
          aria-valuenow={ticks}
          aria-valuetext={valueText}
        >
          <ProgressBoxes ticks={ticks} />
        </Box>
        {shownCaption && (
          <Text variant="caption" color="muted">
            {shownCaption}
          </Text>
        )}
      </Flex>
      <Flex wrap="wrap" align="center" justify="space-between" gap="2">
        <RollButton
          size="sm"
          aria-label={t(
            "datasworn.move.roll-track-progress-for",
            "Roll {{moveName}}: {{track}}",
            { moveName, track: label },
          )}
          onClick={onRoll}
        >
          {t("datasworn.move.roll-track-progress", "Roll {{moveName}}", {
            moveName,
          })}
        </RollButton>
        {endAction}
      </Flex>
    </Stack>
  );
}
