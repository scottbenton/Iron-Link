import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useSecondScreenFeature } from "hooks/advancedFeatures/useSecondScreenFeature";

import { ContributedSettingsAction } from "stores/appSettingsMenu.store";
import { useAppState, usePracticeRolls } from "stores/appState.store";
import { GamePermission, useGameStore } from "stores/game.store";
import {
  useGameCharacter,
  useGameCharactersStore,
} from "stores/gameCharacters.store";
import { useGameLogStore } from "stores/gameLog.store";
import { useMenuState } from "stores/menuState";

import { GameType } from "repositories/game.repository";

import { useDeleteCharacter } from "../../characterSheet/components/CharacterSettingsMenu/useDeleteCharacter";
import { useCanEditCharacter } from "../../characterSheet/hooks/useCanEditCharacter";
import { useCharacterIdOptional } from "../../characterSheet/hooks/useCharacterId";
import { useIsOwnerOfCharacter } from "../../characterSheet/hooks/useIsOwnerOfCharacter";
import { useDeleteGame } from "../../overviewSheet/gameSettings/useDeleteGame";
import { useGameIdOptional } from "../hooks/useGameId";
import { useGameLogColumnSetting } from "../hooks/useGameLogColumnSetting";
import { useGamePageTier } from "../hooks/useGamePageTier";
import { useIsOnCharacterCreatePage } from "../hooks/useIsOnCharacterCreatePage";
import { useGamePermissions } from "../hooks/usePermissions";

/**
 * The game page's part of the app's settings menu: the open character's
 * settings when the person can edit it, the game's (with Second Screen when
 * it is turned on), the log sound, Practice Rolls on a phone and the Game
 * Log's column. Change Theme opens the game page's Theme dialog. Null until
 * the game has loaded.
 */
export function useGameSettingsContribution() {
  const { t } = useTranslation();

  const gameId = useGameIdOptional();
  const gameName = useGameStore((store) => store.game?.name);
  const { gamePermission, gameType } = useGamePermissions();
  const characterCount = useGameCharactersStore(
    (store) => Object.keys(store.characters).length,
  );

  const characterId = useCharacterIdOptional();
  const characterName = useGameCharacter((character) => character?.name);
  const canEditCharacter = useCanEditCharacter();
  const isCharacterOwner = useIsOwnerOfCharacter();

  const secondScreen = useSecondScreenFeature();
  const logSound = useGameLogStore((store) => store.playSoundOnLog);
  const setLogSound = useGameLogStore((store) => store.setPlaySoundOnLog);
  const gameLog = useGameLogColumnSetting();
  const practiceRolls = usePracticeRolls();
  const setPracticeRolls = useAppState((state) => state.setPracticeRolls);
  // The page tabs carry the practice setting from 600px. A phone has none,
  // so its menu does, except on Add Character, which saves no roll to the
  // Game Log itself.
  const phone = useGamePageTier() === "phone";
  const onCreatePage = useIsOnCharacterCreatePage();
  const practiceInMenu = phone && !onCreatePage;

  const menuState = useMenuState();
  const deleteCharacter = useDeleteCharacter();
  const deleteGame = useDeleteGame();

  const {
    setIsCharacterDetailsDialogOpen,
    setIsCharacterStatsDialogOpen,
    setIsCharacterEditAccessDialogOpen,
    setIsThemeDialogOpen,
    setIsGameNameDialogOpen,
    setIsRulesetDialogOpen,
    setIsSecondScreenDialogOpen,
  } = menuState;

  return useMemo(() => {
    if (!gameId || gameName === undefined) return null;

    const isGuide = gamePermission === GamePermission.Guide;
    const editsCharacter = !!characterId && canEditCharacter;

    const onSelect = (action: ContributedSettingsAction) => {
      switch (action) {
        case "characterDetails":
          setIsCharacterDetailsDialogOpen(true);
          break;
        case "characterStats":
          setIsCharacterStatsDialogOpen(true);
          break;
        case "characterAccess":
          setIsCharacterEditAccessDialogOpen(true);
          break;
        case "gameName":
          setIsGameNameDialogOpen(true);
          break;
        case "gameRulesets":
          setIsRulesetDialogOpen(true);
          break;
        case "secondScreen":
          setIsSecondScreenDialogOpen(true);
          break;
        case "theme":
          setIsThemeDialogOpen(true);
          break;
      }
    };

    return {
      game: {
        name: gameName,
        isGuide,
        solo: gameType === GameType.Solo,
        characterCount,
        secondScreen,
      },
      character: editsCharacter
        ? {
            name: characterName ?? t("common.loading", "Loading"),
            isOwner: isCharacterOwner,
            // Delete Game covers a game's only character.
            deleteTakesGame: characterCount === 1 && isGuide,
          }
        : undefined,
      logSound,
      onLogSoundChange: setLogSound,
      practiceRolls: practiceInMenu ? practiceRolls : undefined,
      onPracticeRollsChange: setPracticeRolls,
      gameLog,
      onSelect,
      onDeleteCharacter: deleteCharacter,
      onDeleteGame: deleteGame,
    };
  }, [
    t,
    gameId,
    gameName,
    gamePermission,
    gameType,
    characterCount,
    secondScreen,
    characterId,
    characterName,
    canEditCharacter,
    isCharacterOwner,
    logSound,
    setLogSound,
    practiceInMenu,
    practiceRolls,
    setPracticeRolls,
    gameLog,
    deleteCharacter,
    deleteGame,
    setIsCharacterDetailsDialogOpen,
    setIsCharacterStatsDialogOpen,
    setIsCharacterEditAccessDialogOpen,
    setIsThemeDialogOpen,
    setIsGameNameDialogOpen,
    setIsRulesetDialogOpen,
    setIsSecondScreenDialogOpen,
  ]);
}
