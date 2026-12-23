import { Text } from "ui/components/Text";
import { Center } from "ui/primitives";

import {
  useCharacterPortrait,
  useLoadCharacterPortrait,
} from "stores/character.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";

import { NoteImageMain } from "./NoteImageMain";

interface CharacterMainProps {
  characterId: string;
}

/** A character on the second screen's main area: the portrait and the name. */
export function CharacterMain(props: CharacterMainProps) {
  const { characterId } = props;

  const filename = useGameCharactersStore(
    (store) => store.characters[characterId]?.profileImage?.filename,
  );
  const characterName = useGameCharactersStore(
    (store) => store.characters[characterId]?.name ?? "",
  );

  useLoadCharacterPortrait(characterId, filename);
  const portraitUrl = useCharacterPortrait(characterId).url;

  if (!filename) {
    return (
      <Center flex="1 1 auto" padding="6">
        <Text variant="display" as="h1" align="center">
          {characterName}
        </Text>
      </Center>
    );
  }

  return <NoteImageMain url={portraitUrl} label={characterName} />;
}
