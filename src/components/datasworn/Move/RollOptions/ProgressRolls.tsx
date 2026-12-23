import { useTranslation } from "react-i18next";

import { Text } from "ui/components/Text";
import { Stack } from "ui/primitives";

import { getTrackTypeLabel } from "pages/games/characterSheet/components/TracksSection/common";
import { useRollCompleteProgressTrack } from "pages/games/hooks/useRollCompleteProgressTrack";

import { useTracksStore } from "stores/tracks.store";

import { getProgressRank } from "lib/progressTrack.lib";

import { TrackStatus, TrackTypes } from "repositories/tracks.repository";

import { TrackRollPicker } from "./TrackRollPicker";
import { WorldConnectionRolls } from "./WorldConnectionRolls";

export interface ProgressRollsProps {
  trackType: TrackTypes;
  moveId: string;
  moveName: string;
}

// The game's active tracks of the move's type, newest first, to pick one and
// roll it; for a connection move, the character's world connections first.
export function ProgressRolls(props: ProgressRollsProps) {
  const { trackType, moveId, moveName } = props;
  const { t } = useTranslation();
  const rollTrackProgress = useRollCompleteProgressTrack();

  const tracks = useTracksStore((store) =>
    Object.entries(store.tracks)
      .filter(
        ([, track]) =>
          track.type === trackType && track.status === TrackStatus.Active,
      )
      .sort(
        ([, t1], [, t2]) => t2.createdDate.getTime() - t1.createdDate.getTime(),
      ),
  );
  const isConnectionMove = trackType === TrackTypes.BondProgress;
  const emptyMessage = tracks.length === 0 && (
    <Text variant="bodySm" color="muted">
      {isConnectionMove
        ? t("datasworn.move.no-connections", "No connections to roll.")
        : t(
            "datasworn.move.no-active-tracks",
            "No active {{trackType}} to roll.",
            { trackType: getTrackTypeLabel(trackType, t) },
          )}
    </Text>
  );

  return (
    <Stack gap="3">
      {/* A connection move's world connections come first; it has nothing
        to roll only when neither they nor connection tracks exist. */}
      {isConnectionMove ? (
        <WorldConnectionRolls
          moveId={moveId}
          moveName={moveName}
          emptyMessage={emptyMessage}
        />
      ) : (
        emptyMessage
      )}
      <TrackRollPicker
        moveName={moveName}
        label={
          isConnectionMove
            ? t("datasworn.track-types.bond-progress", "Connection Track")
            : getTrackTypeLabel(trackType, t)
        }
        choices={tracks.map(([trackId, track]) => ({
          id: trackId,
          label: track.label,
          ticks: track.value,
          rank:
            "difficulty" in track
              ? getProgressRank(track.difficulty)
              : undefined,
          type: track.type,
        }))}
        onRoll={(choice) =>
          rollTrackProgress(choice.type, choice.label, choice.ticks, moveId)
        }
      />
    </Stack>
  );
}
