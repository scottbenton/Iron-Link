import { useTranslation } from "react-i18next";

import { capitalize } from "ui/game/shared";

import { useRollCompleteSpecialTrack } from "pages/games/hooks/useRollCompleteSpecialTrack";

import { useSpecialTrackRules } from "stores/dataswornTree.store";

import { getSpecialTrackRollTicks } from "lib/specialTracks.lib";

import { TrackRollPicker } from "./TrackRollPicker";
import { CharacterRollOptionState } from "./common.types";

export interface SpecialTracksProps {
  moveId: string;
  moveName: string;
  tracks: string[];
  characterData: CharacterRollOptionState;
}

// The legacy tracks a move rolls for one character, picked from a select
// when the move offers more than one (Continue a Legacy offers three).
export function SpecialTracks(props: SpecialTracksProps) {
  const { moveId, moveName, tracks, characterData } = props;
  const { t } = useTranslation();
  const specialTracks = useSpecialTrackRules();
  const rollTrackProgress = useRollCompleteSpecialTrack();

  return (
    <TrackRollPicker
      moveName={moveName}
      label={t("datasworn.move.legacy-track", "Legacy track")}
      hideSelectForOne
      choices={tracks.map((trackId) => ({
        id: trackId,
        label: capitalize(specialTracks[trackId].label),
        ticks: getSpecialTrackRollTicks(
          characterData.specialTracks?.[trackId],
          specialTracks[trackId],
        ),
      }))}
      onRoll={(choice) =>
        rollTrackProgress(choice.id, choice.label, choice.ticks, moveId)
      }
    />
  );
}
