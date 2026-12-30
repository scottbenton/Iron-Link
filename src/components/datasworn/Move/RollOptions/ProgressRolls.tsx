import { useTranslation } from "react-i18next";

import { Text } from "ui/components/Text";
import { Stack } from "ui/primitives";

import { useRollCompleteProgressTrack } from "pages/games/hooks/useRollCompleteProgressTrack";

import {
  useChallengeRankRules,
  useTrackRules,
} from "stores/dataswornTree.store";
import { useTracksStore } from "stores/tracks.store";

import { getChallengeRank } from "lib/challengeRanks.lib";
import {
  CONNECTION_TRACK_TYPE,
  getTrackTypeKey,
  getTrackTypeLabel,
} from "lib/trackTypes.lib";

import { TrackStatus } from "repositories/tracks.repository";

import { TrackRollPicker } from "./TrackRollPicker";
import { WorldConnectionRolls } from "./WorldConnectionRolls";

export interface ProgressRollsProps {
  /** The key of `rules.tracks` that the move rolls. */
  trackType: string;
  moveId: string;
  moveName: string;
}

// The game's active tracks of the move's type, newest first, to pick one and
// roll it; for a connection move, the character's world connections first.
export function ProgressRolls(props: ProgressRollsProps) {
  const { trackType, moveId, moveName } = props;
  const { t } = useTranslation();
  const rollTrackProgress = useRollCompleteProgressTrack();
  const trackRules = useTrackRules();
  const rankRules = useChallengeRankRules();

  const tracks = useTracksStore((store) =>
    Object.entries(store.tracks)
      .filter(
        ([, track]) =>
          getTrackTypeKey(track.type, trackRules) === trackType &&
          track.status === TrackStatus.Active,
      )
      .sort(
        ([, t1], [, t2]) => t2.createdDate.getTime() - t1.createdDate.getTime(),
      ),
  );
  const isConnectionMove = trackType === CONNECTION_TRACK_TYPE;
  const emptyMessage = tracks.length === 0 && (
    <Text variant="bodySm" color="muted">
      {isConnectionMove
        ? t("datasworn.move.no-connections", "No connections to roll.")
        : t(
            "datasworn.move.no-active-tracks",
            "No active {{trackType}} to roll.",
            { trackType: getTrackTypeLabel(trackType, trackRules) },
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
            : getTrackTypeLabel(trackType, trackRules)
        }
        choices={tracks.map(([trackId, track]) => ({
          id: trackId,
          label: track.label,
          ticks: track.value,
          rank:
            track.kind !== "clock"
              ? getChallengeRank(track.rank, rankRules)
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
