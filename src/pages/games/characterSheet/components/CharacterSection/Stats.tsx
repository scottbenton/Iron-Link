import { useTranslation } from "react-i18next";

import { SectionHeading } from "ui/layout";
import { Stack } from "ui/primitives";

import { CharacterAddsControl } from "./CharacterAddsControl";
import { CharacterStatGrid } from "./CharacterStatGrid";

// Adds sit above the stats: they change whichever stat or meter the next
// roll uses.
export function Stats() {
  const { t } = useTranslation();
  const title = t("character.character-sidebar.stats", "Stats");

  return (
    <Stack gap="3">
      <CharacterAddsControl />
      <Stack gap="2" as="section">
        <SectionHeading title={title} as="h3" variant="plain" />
        <CharacterStatGrid label={title} variant="compact" />
      </Stack>
    </Stack>
  );
}
