import { Text } from "ui/components/Text";
import { HStack, Stack } from "ui/primitives";

import { useGameCharacter } from "stores/gameCharacters.store";

import { CharacterSettingsMenu } from "../CharacterSettingsMenu";
import { CharacterSheetPortrait } from "./CharacterSheetPortrait";
import { CharacterStatusChips } from "./CharacterStatusChips";

export function CharacterDetails() {
  const name = useGameCharacter((character) => character?.name ?? "");

  return (
    <HStack gap="3" alignItems="center">
      <CharacterSheetPortrait />
      <Stack gap="1" minWidth="0" flex="1" alignItems="start">
        <HStack gap="1" alignItems="center" width="full">
          <Text variant="h3" as="h3" truncate>
            {name}
          </Text>
          <CharacterSettingsMenu />
        </HStack>
        <CharacterStatusChips />
      </Stack>
    </HStack>
  );
}
