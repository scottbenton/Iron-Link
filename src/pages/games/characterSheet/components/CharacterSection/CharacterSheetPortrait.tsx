import { CharacterPortraitAvatar } from "components/characters/CharacterPortraitAvatar";

import { useGameCharacter } from "stores/gameCharacters.store";

import { useCharacterId } from "../../hooks/useCharacterId";

// The character's portrait at the head of the sheet. Decorative: the name
// beside it says who it is.
export function CharacterSheetPortrait() {
  const characterId = useCharacterId();
  const name = useGameCharacter((character) => character?.name ?? "");
  const portraitSettings = useGameCharacter(
    (character) => character?.profileImage,
  );
  const colorScheme = useGameCharacter((character) => character?.colorScheme);

  if (!portraitSettings || !characterId) return null;
  return (
    <CharacterPortraitAvatar
      characterId={characterId}
      name={name}
      portraitSettings={portraitSettings}
      colorScheme={colorScheme}
      size="lg"
      shape="rounded"
      decorative
    />
  );
}
