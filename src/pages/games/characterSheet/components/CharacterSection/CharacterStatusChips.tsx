import { CharacterInitiativeChip } from "components/characters/CharacterInitiativeChip";

import { Flex } from "ui/primitives";

import {
  useGameCharacter,
  useGameCharactersStore,
} from "stores/gameCharacters.store";

import { useCanEditCharacter } from "../../hooks/useCanEditCharacter";
import { useCharacterId } from "../../hooks/useCharacterId";
import { CharacterAccessChip } from "./CharacterAccessChip";

// The chips under the character's name: position, then who can edit.
export function CharacterStatusChips() {
  const characterId = useCharacterId();
  const canEditCharacter = useCanEditCharacter();

  const position = useGameCharacter((character) => character?.position);
  const updatePosition = useGameCharactersStore(
    (store) => store.updateCharacterPosition,
  );

  return (
    <Flex gap="2" flexWrap="wrap" alignItems="center">
      <CharacterInitiativeChip
        position={position}
        onPositionChange={
          canEditCharacter && characterId
            ? (next) => updatePosition(characterId, next)
            : undefined
        }
      />
      <CharacterAccessChip />
    </Flex>
  );
}
