import { useTranslation } from "react-i18next";

import { SectionHeading } from "ui/layout";
import { Grid, Stack } from "ui/primitives";

import { useCanEditCharacter } from "../../hooks/useCanEditCharacter.ts";
import { CharacterMeters } from "./CharacterMeters.tsx";

export function ConditionMeters() {
  const { t } = useTranslation();
  const canEditCharacter = useCanEditCharacter();

  return (
    <Stack gap="2" as="section">
      <SectionHeading
        title={t("character.character-sidebar.meters", "Meters")}
        as="h3"
        variant="plain"
      />
      {/* As many meters to a row as fit, each at least as wide as Momentum
          needs: two steppers either side of its value and menu caret (144px
          with a mouse, so two fit in the default 350px sidebar even with a
          scrollbar showing). The steppers grow on touch; a viewer's meters
          have no steppers. */}
      <Grid
        gap="2"
        gridTemplateColumns={
          canEditCharacter
            ? {
                base: "repeat(auto-fill, minmax(144px, 1fr))",
                _touch: "repeat(auto-fill, minmax(168px, 1fr))",
              }
            : "repeat(auto-fill, minmax(112px, 1fr))"
        }
      >
        <CharacterMeters labelPlacement="border" />
      </Grid>
    </Stack>
  );
}
