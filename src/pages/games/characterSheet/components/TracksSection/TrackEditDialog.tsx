import { useState } from "react";
import { useTranslation } from "react-i18next";

import { toast } from "ui/components/Toast";
import {
  TrackDialog,
  TrackDialogValues,
  TrackType,
  TracksPanelStrings,
} from "ui/game/TracksPanel";

import { useGameId } from "pages/games/gamePageLayout/hooks/useGameId";

import { useChallengeRanks } from "hooks/datasworn/useChallengeRanks";

import {
  useChallengeRankRules,
  useTrackRules,
} from "stores/dataswornTree.store";
import { useTracksStore } from "stores/tracks.store";

import { toTrackItem } from "./trackMappings";

export interface TrackEditDialogProps {
  open: boolean;
  onClose: () => void;
  /** What it adds, or the type of the track it edits. */
  type: TrackType;
  /** The track to edit; adds a new one without it. */
  trackId?: string;
  strings?: Partial<TracksPanelStrings>;
}

/**
 * Adds or edits one of the game's tracks or clocks in the library dialog.
 * Give it a new `key` each time it opens, for a fresh form.
 */
export function TrackEditDialog(props: TrackEditDialogProps) {
  const { open, onClose, type, trackId, strings } = props;
  const { t } = useTranslation();
  const gameId = useGameId();
  const trackRules = useTrackRules();
  const rankRules = useChallengeRankRules();
  const ranks = useChallengeRanks();

  const storedTrack = useTracksStore((store) =>
    trackId ? store.tracks[trackId] : undefined,
  );
  const track = storedTrack
    ? toTrackItem(storedTrack, trackRules, rankRules)
    : undefined;

  const [saving, setSaving] = useState(false);

  const save = (values: TrackDialogValues): Promise<unknown> => {
    const {
      addClock,
      updateClock,
      addHybridTrack,
      addProgressTrack,
      updateProgressTrack,
    } = useTracksStore.getState();
    const { label, description, rank, segments } = values;
    const resetProgress = values.resetProgress ?? false;

    if (type.kind === "clock") {
      return trackId
        ? updateClock(trackId, label, description, segments ?? 6)
        : addClock(gameId, type.key, label, description, segments ?? 6);
    }

    if (!rank) return Promise.reject(new Error("A track needs a rank"));
    if (type.kind === "hybrid" && !trackId) {
      return addHybridTrack(
        gameId,
        type.key,
        label,
        description,
        rank,
        segments ?? 4,
      );
    }
    return trackId
      ? updateProgressTrack(trackId, label, description, rank, resetProgress)
      : addProgressTrack(gameId, type.key, label, description, rank);
  };

  const handleSave = (values: TrackDialogValues) => {
    if (saving) return;
    setSaving(true);
    save(values)
      .then(() => {
        setSaving(false);
        onClose();
      })
      .catch(() => {
        setSaving(false);
        toast.error(
          trackId
            ? t(
                "character.character-sidebar.track-update-error",
                "Error updating track",
              )
            : t(
                "character.character-sidebar.track-add-error",
                "Error adding track",
              ),
        );
      });
  };

  return (
    <TrackDialog
      open={open}
      onClose={onClose}
      type={type}
      track={track}
      ranks={ranks}
      onSave={handleSave}
      saving={saving}
      strings={strings}
    />
  );
}
