import { useTranslation } from "react-i18next";

import { SectionHeading } from "ui/layout";
import { Stack } from "ui/primitives";

import { CharacterAddsControl } from "./CharacterAddsControl";
import { CharacterStatGrid } from "./CharacterStatGrid";

// Adds sit at the end of the Stats heading's line: they change whichever
// stat or meter the next roll uses.
export function Stats() {
  const { t } = useTranslation();
  const title = t("character.character-sidebar.stats", "Stats");

  return (
    <Stack gap="2" as="section">
      <SectionHeading
        title={title}
        as="h3"
        variant="plain"
        actions={<CharacterAddsControl size="sm" />}
      />
      <CharacterStatGrid label={title} variant="compact" />
    </Stack>
  );
}
