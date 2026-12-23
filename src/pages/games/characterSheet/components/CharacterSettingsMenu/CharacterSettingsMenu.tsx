import { CharacterSettingsMenu as LibraryCharacterSettingsMenu } from "ui/layout";

import { ContributedSettingsAction } from "stores/appSettingsMenu.store";

import { useGameSettingsContribution } from "../../../gamePageLayout/GameSettings/useGameSettingsContribution";
import { useHasGameOverview } from "../../../gamePageLayout/hooks/useHasGameOverview";

/**
 * The gear beside the character's name: that character's own settings and,
 * in a game with no overview page to hold them, the game's. Its dialogs,
 * the Theme dialog included, are mounted once for the game page by
 * `GameSettings`.
 */
export function CharacterSettingsMenu() {
  const settings = useGameSettingsContribution();
  const hasOverview = useHasGameOverview();

  if (!settings?.character) {
    return null;
  }

  return (
    <LibraryCharacterSettingsMenu
      character={settings.character}
      game={settings.game}
      showGameSettings={!hasOverview}
      logSound={settings.logSound}
      onLogSoundChange={settings.onLogSoundChange}
      onSelect={(action) =>
        settings.onSelect(action as ContributedSettingsAction)
      }
      onDeleteCharacter={settings.onDeleteCharacter}
      onDeleteGame={settings.onDeleteGame}
    />
  );
}
