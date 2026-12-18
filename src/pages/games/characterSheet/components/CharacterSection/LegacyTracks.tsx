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

import { useCanEditCharacter } from "../../hooks/useCanEditCharacter";
import { useCharacterId } from "../../hooks/useCharacterId";
import {
  isLegacyTrackKey,
  useSpecialTrackKind,
} from "../../hooks/useSpecialTrackKind";
import { SpecialTrack } from "./SpecialTrack";

export interface LegacyTracksProps {
  headingVariant?: SectionHeadingProps["variant"];
}

// Starforged's legacy tracks, Ironsworn's bonds, Elegy's elegies: the
// character's special tracks.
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
  const updateSpecialTrackValue = useGameCharactersStore(
    (store) => store.updateSpecialTrackValue,
  );

  const handleChange = useCallback(
    (key: string, value: number) => {
      if (characterId) {
        updateSpecialTrackValue(characterId, key, value).catch(() => {});
      }
    },
    [characterId, updateSpecialTrackValue],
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
            label={rule.label}
            legacy={isLegacyTrackKey(key)}
            ticks={values[key]?.value ?? 0}
            onChange={canEditCharacter ? handleChange : undefined}
          />
        ))}
      </TrackGrid>
    </Stack>
  );
}
