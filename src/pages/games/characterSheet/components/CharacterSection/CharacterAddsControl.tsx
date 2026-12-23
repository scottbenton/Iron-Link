import { useTranslation } from "react-i18next";

import { AddsControl, AddsControlProps } from "ui/game/ConditionMeter";

import {
  useGameCharacter,
  useGameCharactersStore,
} from "stores/gameCharacters.store.ts";

import { useCanEditCharacter } from "../../hooks/useCanEditCharacter.ts";
import { useCharacterId } from "../../hooks/useCharacterId.ts";

export interface CharacterAddsControlProps {
  size?: AddsControlProps["size"];
  className?: string;
}

// The character's adds, which change whichever stat or meter the next roll
// uses. Read-only for someone who can't edit the character.
export function CharacterAddsControl(props: CharacterAddsControlProps) {
  const { size, className } = props;
  const { t } = useTranslation();
  const characterId = useCharacterId();
  const canEditCharacter = useCanEditCharacter();

  const adds = useGameCharacter((character) => character?.adds ?? 0);
  const updateAdds = useGameCharactersStore(
    (store) => store.updateCharacterAdds,
  );

  return (
    <AddsControl
      label={t("character.character-sidebar.adds", "Adds")}
      value={adds}
      size={size}
      className={className}
      onChange={
        canEditCharacter && characterId
          ? (value) => {
              updateAdds(characterId, value).catch(() => {});
            }
          : undefined
      }
    />
  );
}
