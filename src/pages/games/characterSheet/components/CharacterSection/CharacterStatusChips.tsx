import { CharacterInitiativeChip } from "components/characters/CharacterInitiativeChip";

import { Flex } from "ui/primitives";

import {
  useGameCharacter,
  useGameCharactersStore,
} from "stores/gameCharacters.store";

import { useCanEditCharacter } from "../../hooks/useCanEditCharacter";
import { useCharacterId } from "../../hooks/useCharacterId";
import { CharacterAccessChip } from "./CharacterAccessChip";

// The chips under the character's name: initiative, then who can edit.
export function CharacterStatusChips() {
  const characterId = useCharacterId();
  const canEditCharacter = useCanEditCharacter();

  const initiativeStatus = useGameCharacter(
    (character) => character?.initiativeStatus,
  );
  const updateInitiativeStatus = useGameCharactersStore(
    (store) => store.updateCharacterInitiativeStatus,
  );

  return (
    <Flex gap="2" flexWrap="wrap" alignItems="center">
      <CharacterInitiativeChip
        status={initiativeStatus}
        onStatusChange={
          canEditCharacter && characterId
            ? (status) => updateInitiativeStatus(characterId, status)
            : undefined
        }
      />
      <CharacterAccessChip />
    </Flex>
  );
}
