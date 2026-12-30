import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { MomentumMeter } from "ui/game/ConditionMeter";
import { toTitleCase } from "ui/game/shared";

import { useDebouncedSync } from "hooks/useDebouncedSync";

import { useGameCharactersStore } from "stores/gameCharacters.store.ts";

import { useCanEditCharacter } from "../../hooks/useCanEditCharacter.ts";
import { useCharacterId } from "../../hooks/useCharacterId.ts";
import { useCharacterMomentum } from "../../hooks/useCharacterMomentum.ts";
import { useMomentumParameters } from "../../hooks/useMomentumParameters.ts";

// Momentum (Focus in Elegy), where the rules have it. Its value opens a menu
// with Reset; burning momentum happens from a roll.
export function MomentumMeterSection() {
  const { t } = useTranslation();
  const characterId = useCharacterId();
  const canEditCharacter = useCanEditCharacter();

  const momentum = useCharacterMomentum();
  const updateCharacterMomentum = useGameCharactersStore(
    (store) => store.updateCharacterMomentum,
  );
  const parameters = useMomentumParameters();

  const persist = useCallback(
    (value: number) => {
      if (characterId) {
        updateCharacterMomentum(characterId, value).catch(() => {});
      }
    },
    [characterId, updateCharacterMomentum],
  );
  const [value, setValue] = useDebouncedSync(persist, momentum);

  if (!parameters) return null;

  return (
    <MomentumMeter
      label={toTitleCase(parameters.label)}
      resetLabel={t(
        "character.character-sidebar.momentum-track-reset",
        "Reset",
      )}
      value={value}
      min={parameters.min}
      max={parameters.max}
      resetValue={parameters.resetValue}
      onChange={canEditCharacter ? setValue : undefined}
    />
  );
}
