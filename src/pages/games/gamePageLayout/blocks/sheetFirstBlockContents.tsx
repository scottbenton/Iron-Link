import { Stack } from "ui/primitives";

import { ExperienceSection } from "pages/games/characterSheet/components/CharacterSection/ExperienceSection";
import { ImpactsSection } from "pages/games/characterSheet/components/CharacterSection/ImpactsSection";
import { LegacyTracks } from "pages/games/characterSheet/components/CharacterSection/LegacyTracks";
import { CharactersAndUsersTab } from "pages/games/overviewSheet/CharactersAndUsersTab";

// Sheet First's own blocks, at module scope so React keeps the same
// component type from one render to the next. The band above the center
// tabs shows the character (or the game's name), so these leave it out.

/** A character's legacy tracks (or experience) and impacts. */
export function LegacyContent() {
  return (
    <Stack gap="6">
      <LegacyTracks />
      <ExperienceSection />
      <ImpactsSection />
    </Stack>
  );
}

/** The game's characters and players, under the band with its name. */
export function GameCharactersContent() {
  return <CharactersAndUsersTab />;
}
