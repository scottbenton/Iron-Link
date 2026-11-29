import { uiSchemeNames } from "providers/ThemeProvider/uiSchemeNames";

import { CharacterPortrait } from "ui/game/CharacterPortrait";

import { useCharacterRingColor } from "pages/games/hooks/useCharacterRingColor";

import {
  useCharacterPortrait,
  useLoadCharacterPortrait,
} from "stores/character.store";
import { useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";

/**
 * A character's 24px portrait for the phone's character switcher: their
 * picture, or their initials, ringed in their colour scheme, else the game's or the viewer's.
 */
export function SwitcherPortrait(props: { characterId: string }) {
  const { characterId } = props;
  const character = useGameCharactersStore(
    (store) => store.characters[characterId],
  );
  const filename = character?.profileImage?.filename;
  useLoadCharacterPortrait(characterId, filename);
  const portraitUrl = useCharacterPortrait(characterId).url;
  const gameScheme = useGameStore((store) => store.game?.colorScheme);
  const ringColor = useCharacterRingColor(gameScheme);

  if (!character) return null;
  return (
    <CharacterPortrait
      name={character.name}
      portraitUrl={filename ? portraitUrl : undefined}
      crop={character.profileImage ?? undefined}
      colorScheme={uiSchemeNames[ringColor(character.colorScheme)]}
      size="xs"
      decorative
    />
  );
}
