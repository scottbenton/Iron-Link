import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { TrackGrid } from "ui/game/ProgressTrack";
import { SectionHeading, SectionHeadingProps } from "ui/layout";
import { Stack } from "ui/primitives";

import { useSpecialTrackRules } from "stores/dataswornTree.store";
import {
  useGameCharacter,
  useGameCharactersStore,
} from "stores/gameCharacters.store";

import { getSpecialTrackTicks, toSpecialTrack } from "lib/specialTracks.lib";

import { useCanEditCharacter } from "../../hooks/useCanEditCharacter";
import { useCharacterId } from "../../hooks/useCharacterId";
import { useSpecialTrackKind } from "../../hooks/useSpecialTrackKind";
import { SpecialTrack } from "./SpecialTrack";

export interface LegacyTracksProps {
  headingVariant?: SectionHeadingProps["variant"];
}

// The character's special tracks: Starforged's legacy tracks, Ironsworn's
// bonds.
export function LegacyTracks(props: LegacyTracksProps) {
  const { headingVariant } = props;
  const { t } = useTranslation();
  const characterId = useCharacterId();
  const canEditCharacter = useCanEditCharacter();

  const values = useGameCharacter(
    (character) => character?.specialTracks ?? {},
  );
  const specialTrackRules = useSpecialTrackRules();
  const kind = useSpecialTrackKind();
  const updateSpecialTrack = useGameCharactersStore(
    (store) => store.updateSpecialTrack,
  );

  const handleChange = useCallback(
    (key: string, ticks: number) => {
      if (characterId) {
        updateSpecialTrack(
          characterId,
          key,
          toSpecialTrack(ticks, specialTrackRules[key]),
        ).catch(() => {});
      }
    },
    [characterId, specialTrackRules, updateSpecialTrack],
  );

  const tracks = Object.entries(specialTrackRules);
  if (tracks.length === 0) return null;

  return (
    <Stack gap="2" as="section">
      <SectionHeading
        title={
          kind === "legacy"
            ? t("character.character-sidebar.legacy-tracks", "Legacy Tracks")
            : t("character.character-sidebar.special-tracks", "Special Tracks")
        }
        as="h3"
        variant={headingVariant}
      />
      <TrackGrid>
        {tracks.map(([key, rule]) => (
          <SpecialTrack
            key={key}
            trackKey={key}
            rule={rule}
            ticks={getSpecialTrackTicks(values[key], rule)}
            onChange={canEditCharacter ? handleChange : undefined}
          />
        ))}
      </TrackGrid>
    </Stack>
  );
}
