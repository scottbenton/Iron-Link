import { useTranslation } from "react-i18next";

import { AppSettingsMenu } from "components/Layout/AppSettingsMenu";

import { CharacterSwitcher } from "ui/game/CharacterSwitcher";
import { NavBar } from "ui/layout";

import { useCharacterIdOptional } from "pages/games/characterSheet/hooks/useCharacterId";
import { pathConfig } from "pages/pathConfig";

import { useGameStore } from "stores/game.store";
import { useGameCharacter } from "stores/gameCharacters.store";

import { useGameId } from "../hooks/useGameId";
import { useHasGameOverview } from "../hooks/useHasGameOverview";
import { useIsOnCharacterCreatePage } from "../hooks/useIsOnCharacterCreatePage";
import { useSortedGameCharacters } from "../hooks/useSortedGameCharacters";
import { SwitcherPortrait } from "./SwitcherPortrait";

export interface GamePageNavBarProps {
  /** The phone layout: a back button and the character switcher. */
  phone: boolean;
}

/**
 * The game page's bar. Its title is the page's h1: on phones the character
 * switcher, which stands in for the page tabs; wider, the character's or the
 * game's name, read by screen readers only.
 */
export function GamePageNavBar(props: GamePageNavBarProps) {
  const { phone } = props;
  const { t } = useTranslation();
  const gameId = useGameId();
  const characterId = useCharacterIdOptional();
  const isOnCreatePage = useIsOnCharacterCreatePage();
  const gameName = useGameStore((state) => state.game?.name);
  const characterName = useGameCharacter((character) => character?.name);
  const characters = useSortedGameCharacters();
  const hasOverview = useHasGameOverview();

  // Back goes up to the game, which a solo game only has as its characters:
  // from one of them, back is the game list; from Add Character, the game
  // (its first character) if it has any.
  const backHref =
    (characterId && hasOverview) ||
    (isOnCreatePage && (hasOverview || characters.length > 0))
      ? pathConfig.game(gameId)
      : pathConfig.gameSelect;

  const loading = t("common.loading", "Loading");
  const pageName = characterId ? characterName : gameName;

  return (
    <NavBar
      title={
        phone ? (
          <CharacterSwitcher
            characters={characters.map((character) => ({
              ...character,
              href: pathConfig.gameCharacter(gameId, character.id),
              portrait: <SwitcherPortrait characterId={character.id} />,
            }))}
            current={characterId ?? (isOnCreatePage ? "add" : "overview")}
            gameName={gameName ?? loading}
            overviewHref={hasOverview ? pathConfig.game(gameId) : undefined}
            addCharacterHref={pathConfig.gameCharacterCreate(gameId)}
          />
        ) : (
          (pageName ?? loading)
        )
      }
      backHref={phone ? backHref : undefined}
      actions={<AppSettingsMenu />}
    />
  );
}
