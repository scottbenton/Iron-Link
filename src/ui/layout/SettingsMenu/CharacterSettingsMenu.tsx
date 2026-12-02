import { GearSixIcon } from "@phosphor-icons/react";
import { useState } from "react";

import { IconButton } from "../../components/IconButton";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuSeparator,
  MenuTrigger,
} from "../../components/Menu";
import { DeleteConfirm } from "./DeleteConfirm";
import { SettingsItems } from "./SettingsItems";
import { PendingDelete, SharedMenuProps } from "./settingsMenuProps";
import {
  SettingsMenuCharacter,
  SettingsMenuGame,
  getCharacterMenuItems,
  getGameItems,
} from "./settingsMenuSections";
import { useSettingsMenuStrings } from "./useSettingsMenuStrings";

export interface CharacterSettingsMenuProps extends SharedMenuProps {
  character: SettingsMenuCharacter;
  /** The game, for what applies (a solo game has no Edit Access). */
  game?: SettingsMenuGame;
  /**
   * Adds the game's settings under the character's, for a game with no
   * overview page to hold them (a solo game).
   */
  showGameSettings?: boolean;
  /** The device's log sound setting, checked when on (shared games only). */
  logSound?: boolean;
  onLogSoundChange?: (on: boolean) => void;
  /** Called after the person confirms Delete Game. */
  onDeleteGame?: () => void;
}

/**
 * The character column's menu: a shortcut to that character's own actions
 * (Change Name or Portrait, Update Stats, Edit Access, Change Theme, Delete
 * Character) and, with `showGameSettings`, the game's below them. No app
 * settings. The rail's SettingsMenu has all of these too.
 */
export function CharacterSettingsMenu(props: CharacterSettingsMenuProps) {
  const {
    character,
    game,
    showGameSettings,
    logSound,
    onLogSoundChange,
    onSelect,
    onDeleteCharacter,
    onDeleteGame,
    trigger,
    side = "bottom",
    align = "end",
    tooltipSide = "bottom",
    open,
    defaultOpen,
    onOpenChange,
  } = props;
  const strings = useSettingsMenuStrings(props.strings);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);
  const gameItems = showGameSettings && game ? getGameItems(game) : [];

  return (
    <>
      <Menu open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <MenuTrigger
          render={
            trigger ?? (
              <IconButton
                label={strings.characterTriggerLabel}
                size="sm"
                tooltipSide={tooltipSide}
              >
                <GearSixIcon />
              </IconButton>
            )
          }
        />
        <MenuContent side={side} align={align}>
          <MenuGroup label={strings.characterHeading(character.name)}>
            <SettingsItems
              items={getCharacterMenuItems(character, game)}
              strings={strings}
              onSelect={onSelect}
              onRequestDelete={setPendingDelete}
            />
          </MenuGroup>
          {gameItems.length > 0 && (
            <>
              <MenuSeparator />
              <MenuGroup label={strings.gameHeading}>
                <SettingsItems
                  items={gameItems}
                  strings={strings}
                  onSelect={onSelect}
                  onRequestDelete={setPendingDelete}
                  logSound={logSound}
                  onLogSoundChange={onLogSoundChange}
                />
              </MenuGroup>
            </>
          )}
        </MenuContent>
      </Menu>
      <DeleteConfirm
        pending={pendingDelete}
        onDone={() => setPendingDelete(null)}
        strings={strings}
        characterName={character.name}
        deleteTakesGame={character.deleteTakesGame}
        game={game}
        onDeleteCharacter={onDeleteCharacter}
        onDeleteGame={onDeleteGame}
      />
    </>
  );
}
