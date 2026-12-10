import { useId } from "react";
import { useTranslation } from "react-i18next";

import { Box, Flex } from "ui/primitives";

import { CharacterMeters } from "../CharacterSection/CharacterMeters";
import { CharacterStatGrid } from "../CharacterSection/CharacterStatGrid";

/**
 * Everything the character rolls, in one row: the stats, then the meters
 * and momentum, each at its own width, 6px apart like the stat cards. They
 * wrap when the sheet is narrow; nothing stretches across, and everything
 * in a line shares its height.
 */
export function SheetFirstRolls() {
  const { t } = useTranslation();
  const statsId = useId();
  const metersId = useId();
  const statsTitle = t("character.character-sidebar.stats", "Stats");

  return (
    <Flex flexWrap="wrap" alignItems="stretch" gap="1.5" minWidth="0">
      {/* The stats at the width their cards need, as tall as the line. */}
      <Box
        as="section"
        aria-labelledby={statsId}
        display="grid"
        css={{
          flex: "0 1 400px",
          minWidth: "min(100%, 300px)",
          paddingBottom: "var(--border-widths-ledge)",
          "& > div, & > div > ul": { height: "100%" },
        }}
      >
        <Box as="h3" id={statsId} srOnly>
          {statsTitle}
        </Box>
        <CharacterStatGrid label={statsTitle} />
      </Box>
      <Flex
        as="section"
        aria-labelledby={metersId}
        flexWrap="wrap"
        gap="1.5"
        minWidth="0"
        css={{ "& > [role=group]": { flex: "none" } }}
      >
        <Box as="h3" id={metersId} srOnly>
          {t("character.character-sidebar.meters", "Meters")}
        </Box>
        <CharacterMeters />
      </Flex>
    </Flex>
  );
}
