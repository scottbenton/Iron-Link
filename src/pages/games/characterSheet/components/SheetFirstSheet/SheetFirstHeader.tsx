import { Text } from "ui/components/Text";
import { Box } from "ui/primitives";

import { useGameCharacter } from "stores/gameCharacters.store";

import { CharacterAddsControl } from "../CharacterSection/CharacterAddsControl";
import { CharacterSheetPortrait } from "../CharacterSection/CharacterSheetPortrait";
import { CharacterStatusChips } from "../CharacterSection/CharacterStatusChips";
import { CharacterSettingsMenu } from "../CharacterSettingsMenu";

/**
 * The character across the top of the Sheet First sheet, with no card: the
 * portrait, the name with its chips under it, then Adds and the
 * character's settings at the end. Where the sheet is narrow, Adds drops to
 * its own line and the settings stay at the top.
 */
export function SheetFirstHeader() {
  const name = useGameCharacter((character) => character?.name ?? "");

  return (
    <Box
      display="grid"
      alignItems="center"
      columnGap="3"
      rowGap="2"
      minWidth="0"
      css={{
        gridTemplateColumns: "auto minmax(0, 1fr) auto",
        gridTemplateAreas: '"portrait identity gear" "portrait adds adds"',
        "@container sheet (min-width: 560px)": {
          gridTemplateColumns: "auto minmax(0, 1fr) auto auto",
          gridTemplateAreas: '"portrait identity adds gear"',
        },
      }}
    >
      <Box gridArea="portrait" alignSelf="start">
        <CharacterSheetPortrait />
      </Box>
      <Box
        gridArea="identity"
        display="grid"
        justifyItems="start"
        gap="1"
        minWidth="0"
      >
        <Text variant="h3" as="h3" css={{ overflowWrap: "anywhere" }}>
          {name}
        </Text>
        <CharacterStatusChips />
      </Box>
      <Box gridArea="adds" justifySelf="start">
        <CharacterAddsControl />
      </Box>
      <Box gridArea="gear" justifySelf="end">
        <CharacterSettingsMenu />
      </Box>
    </Box>
  );
}
