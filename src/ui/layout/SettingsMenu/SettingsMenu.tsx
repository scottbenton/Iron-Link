import { GearSixIcon } from "@phosphor-icons/react";
import { Fragment, useState } from "react";

import { css } from "styled-system/css";

import { Chip } from "../../components/Chip";
import { IconButton } from "../../components/IconButton";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuSeparator,
  MenuTrigger,
} from "../../components/Menu";
import { GameLayoutDialog, GameLogColumnSetting } from "../GameLayoutDialog";
import { DeleteConfirm } from "./DeleteConfirm";
import { SettingsItems } from "./SettingsItems";
import { PendingDelete, SharedMenuProps } from "./settingsMenuProps";
import {
  SettingsMenuContext,
  SettingsMenuGame,
  SettingsMenuGamePageLayout,
  SettingsMenuSection,
  getSettingsMenuSections,
} from "./settingsMenuSections";
import {
  SettingsMenuColorMode,
  SettingsMenuStrings,
  SettingsMenuThemeScope,
} from "./settingsMenuStrings";
import { useSettingsMenuStrings } from "./useSettingsMenuStrings";

export interface SettingsMenuProps
  extends SettingsMenuContext,
    SharedMenuProps {
  /**
   * The colour mode now; the Dark Mode item shows it checked. Unused with
   * `hideColorMode`, where `ColorModeToggle` takes these instead.
   */
  colorMode?: SettingsMenuColorMode;
  onColorModeChange?: (mode: SettingsMenuColorMode) => void;
  /** The device's log sound setting, checked when on (shared games only). */
  logSound?: boolean;
  onLogSoundChange?: (on: boolean) => void;
  /** Called when Practice Rolls is ticked or cleared; see `practiceRolls`. */
  onPracticeRollsChange?: (on: boolean) => void;
  /** Called with the layout chosen in the Game Layout dialog. */
  onGamePageLayoutChange?: (layout: SettingsMenuGamePageLayout) => void;
  /** The Game Log's column, which the Game Layout dialog can move. */
  gameLog?: GameLogColumnSetting;
  /** Called after the person confirms Delete Game. */
  onDeleteGame?: () => void;
}

/**
 * Places the 20px chip the gear wears while the practice rolls it offers
 * are on. It hangs out of the gear's layout, so the gear and the bar
 * around it keep their size and place: its middle sits 29px below the
 * gear's, on the bottom edge of the phone's 56px top bar (`NavBar`), and
 * its right edge is the gear's, past the button's 1px border. It is inside
 * the gear's button, so a tap on it opens the menu, and it draws in the top
 * bar's layer, under menus, dialogs and toasts.
 */
const practiceChipPlacement = css({
  position: "absolute",
  top: "calc(50% + 19px)",
  right: "-1px",
  display: "flex",
  width: "max-content",
});

function themeScope(game?: SettingsMenuGame): SettingsMenuThemeScope {
  if (!game) return "app";
  // A solo game with one character keeps its theme on the game.
  return game.solo && (game.characterCount ?? 1) < 2 ? "solo" : "game";
}

function headingFor(
  section: SettingsMenuSection,
  strings: SettingsMenuStrings,
  characterName?: string,
) {
  switch (section.id) {
    case "character":
      return strings.characterHeading(characterName ?? "");
    case "game":
      return strings.gameHeading;
    case "app":
      return strings.appHeading;
    default:
      // Change Theme names itself and covers every level.
      return undefined;
  }
}

/**
 * The one settings menu, from the gear on the nav rail or on a phone's top
 * bar. Its sections appear only where they apply, each under a small label:
 * the open character's settings (when the person can edit it), the game's
 * (inside a game; changes only for its Guides, plus the device's log sound
 * for everyone in a shared game), Change Theme (one item for every level,
 * opening the Theme dialog), then the app's, where Game Layout opens its
 * own dialog. Each Delete is the last item of
 * its section and asks first. On the rail, pass `hideColorMode` and put a
 * `ColorModeToggle` above the gear; phones keep Dark Mode in the menu.
 * Practice Rolls joins the game's section where the page asks for it, and
 * while it is on the gear wears a Practice Rolls On chip.
 */
export function SettingsMenu(props: SettingsMenuProps) {
  const {
    character,
    game,
    isAdmin,
    signedIn,
    hideColorMode,
    hideTheme,
    gamePageLayout,
    practiceRolls,
    onPracticeRollsChange,
    onGamePageLayoutChange,
    gameLog,
    colorMode,
    onColorModeChange,
    logSound,
    onLogSoundChange,
    onSelect,
    onDeleteCharacter,
    onDeleteGame,
    trigger,
    side = "bottom",
    align = "end",
    tooltipSide,
    open,
    defaultOpen,
    onOpenChange,
  } = props;
  const strings = useSettingsMenuStrings(props.strings);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);
  const [gameLayoutOpen, setGameLayoutOpen] = useState(false);

  const sections = getSettingsMenuSections({
    character,
    game,
    isAdmin,
    signedIn,
    hideColorMode,
    hideTheme,
    gamePageLayout,
    practiceRolls,
  });
  const practiceOn =
    !!practiceRolls &&
    sections.some((section) => section.items.includes("practiceRolls"));

  return (
    <>
      <Menu open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <MenuTrigger
          render={
            trigger ?? (
              <IconButton
                label={
                  practiceOn
                    ? strings.triggerPracticeLabel
                    : strings.triggerLabel
                }
                tooltipSide={tooltipSide}
              >
                <GearSixIcon />
                {practiceOn && (
                  <span className={practiceChipPlacement} aria-hidden>
                    <Chip size="xs" variant="strong" tone="accent">
                      {strings.practiceRollsOn}
                    </Chip>
                  </span>
                )}
              </IconButton>
            )
          }
        />
        <MenuContent side={side} align={align}>
          {sections.map((section, index) => (
            <Fragment key={section.id}>
              {index > 0 && <MenuSeparator />}
              <MenuGroup label={headingFor(section, strings, character?.name)}>
                <SettingsItems
                  items={section.items}
                  strings={strings}
                  onSelect={onSelect}
                  onRequestDelete={setPendingDelete}
                  themeDescription={strings.themeDescription(themeScope(game))}
                  colorMode={colorMode}
                  onColorModeChange={onColorModeChange}
                  logSound={logSound}
                  onLogSoundChange={onLogSoundChange}
                  practiceRolls={practiceRolls}
                  onPracticeRollsChange={onPracticeRollsChange}
                  gamePageLayout={gamePageLayout}
                  onOpenGameLayout={() => setGameLayoutOpen(true)}
                />
              </MenuGroup>
            </Fragment>
          ))}
        </MenuContent>
      </Menu>
      <DeleteConfirm
        pending={pendingDelete}
        onDone={() => setPendingDelete(null)}
        strings={strings}
        characterName={character?.name}
        game={game}
        onDeleteCharacter={onDeleteCharacter}
        onDeleteGame={onDeleteGame}
      />
      {gamePageLayout && (
        <GameLayoutDialog
          open={gameLayoutOpen}
          onClose={() => setGameLayoutOpen(false)}
          value={gamePageLayout}
          onValueChange={(layout) => onGamePageLayoutChange?.(layout)}
          gameLog={gameLog}
        />
      )}
    </>
  );
}
