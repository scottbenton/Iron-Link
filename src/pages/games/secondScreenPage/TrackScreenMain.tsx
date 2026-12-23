import { useId } from "react";

import { useProgressTrackValueText } from "components/datasworn/ProgressTrack/useProgressTrackValueText";

import { Text } from "ui/components/Text";
import { Clock } from "ui/game/Clock";
import { ProgressBoxes } from "ui/game/ProgressTrack";
import { Box, Stack } from "ui/primitives";

import { useTracksStore } from "stores/tracks.store";

import { TrackTypes } from "repositories/tracks.repository";

interface TrackScreenMainProps {
  trackId: string;
}

// A track on the second screen: its name, then its progress boxes, its clock,
// or a scene challenge's boxes and four segment clock side by side. Shown to
// the table, so nothing here changes the track.
export function TrackScreenMain(props: TrackScreenMainProps) {
  const { trackId } = props;

  const track = useTracksStore((store) => store.tracks[trackId]);

  const labelId = useId();
  const getValueText = useProgressTrackValueText();

  if (!track) {
    return null;
  }

  const ticks = track.type !== TrackTypes.Clock ? track.value : 0;

  return (
    <Stack
      flex="1 1 auto"
      align="center"
      justify="center"
      gap="8"
      paddingInline="4"
      paddingBottom="16"
    >
      <Text variant="display" as="h1" align="center" id={labelId}>
        {track.label}
      </Text>
      <Box
        display="flex"
        flexWrap="wrap"
        alignItems="center"
        justifyContent="center"
        gap="6"
        width="100%"
      >
        {track.type !== TrackTypes.Clock && (
          <Box
            role="progressbar"
            aria-labelledby={labelId}
            aria-valuemin={0}
            aria-valuemax={40}
            aria-valuenow={ticks}
            aria-valuetext={getValueText(ticks)}
            flex="1 1 320px"
            maxWidth="640px"
          >
            <ProgressBoxes
              ticks={ticks}
              css={{ "--progress-boxes-max-width": "640px" }}
            />
          </Box>
        )}
        {(track.type === TrackTypes.Clock ||
          track.type === TrackTypes.SceneChallenge) && (
          <Clock
            label={track.label}
            hideLabel
            segments={track.type === TrackTypes.Clock ? track.segments : 4}
            value={
              track.type === TrackTypes.Clock
                ? track.value
                : track.segmentsFilled
            }
            size={track.type === TrackTypes.Clock ? "lg" : "md"}
          />
        )}
      </Box>
    </Stack>
  );
}
