import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { Card, CardHeader, CardLinkOverlay } from "ui/components/Card";
import { VisuallyHidden } from "ui/components/VisuallyHidden";
import { GlobeHemisphereWestIcon, WarningCircleIcon } from "ui/icons";
import { Box } from "ui/primitives";

import { pathConfig } from "pages/pathConfig";

import { useRulesPackageRegistry } from "hooks/datasworn/useRulesPackageRegistry";

import { useUsersGames } from "stores/users.games.store";

import {
  getUnknownRulesPackageIds,
  getUnknownRulesPackages,
} from "data/rulesPackageRegistry";

import { IGame } from "services/game.service";

import { GameCharacterPortraits } from "./GameCharacterPortraits";
import { getGameRulesPackageNames } from "./getGameRulesPackageNames";

export interface GameCardProps {
  gameId: string;
  game: IGame;
}

export function GameCard(props: GameCardProps) {
  const { gameId, game } = props;
  const { t } = useTranslation();
  const registry = useRulesPackageRegistry();

  const gameCharacters = useUsersGames(
    (store) => store.characterDisplayDetails[gameId],
  );
  const hasCharacters =
    !!gameCharacters && Object.keys(gameCharacters).length > 0;

  const worldName = useUsersGames((store) =>
    game.worldId ? store.worldNames[game.worldId] : undefined,
  );

  // Rules packages don't say which setting a game is played in (a Sundered
  // Isles game may be in the Forge), so a linked world names it instead.
  const rulesPackageString = useMemo(
    () =>
      getGameRulesPackageNames(game.rulesets, game.expansions, registry).join(
        ", ",
      ),
    [game.rulesets, game.expansions, registry],
  );

  // Packages a newer build (or a preview) added, which this one can't load.
  const unknownPackageIds = useMemo(
    () =>
      getUnknownRulesPackageIds(
        getUnknownRulesPackages(game.rulesets, game.expansions, registry),
      ),
    [game.rulesets, game.expansions, registry],
  );

  // The portraits are pictures only, so their names are read here.
  const characterNames = useMemo(
    () =>
      Object.values(gameCharacters ?? {})
        .map((character) => character.name)
        .sort((a, b) => a.localeCompare(b))
        .join(", "),
    [gameCharacters],
  );

  return (
    <Card padding={hasCharacters ? "sm" : "md"} render={<li />}>
      <CardHeader
        titleAs="h2"
        avatar={
          gameCharacters && (
            <GameCharacterPortraits
              gameCharacterDetails={gameCharacters}
              gameColorScheme={game.colorScheme}
            />
          )
        }
        title={
          <CardLinkOverlay
            render={<LinkComponent href={pathConfig.game(gameId)} />}
          >
            <Box
              as="span"
              fontFamily="heading"
              textTransform="uppercase"
              letterSpacing="label"
            >
              {game.name}
            </Box>
          </CardLinkOverlay>
        }
        subtitle={
          <Box as="span" display="grid" gap="1">
            <Box
              as="span"
              display="inline-flex"
              alignItems="center"
              gap="1"
              fontFamily="heading"
              textTransform="uppercase"
              letterSpacing="label"
            >
              {worldName ? (
                <>
                  <GlobeHemisphereWestIcon aria-hidden />
                  <VisuallyHidden>
                    {t("game.list.world-label", "World:")}{" "}
                  </VisuallyHidden>
                  {worldName}
                </>
              ) : (
                rulesPackageString
              )}
            </Box>
            {unknownPackageIds.length > 0 && (
              // A line of text rather than a chip, so a long list wraps
              // inside the card.
              <Box
                as="span"
                display="grid"
                gridTemplateColumns="auto minmax(0, 1fr)"
                alignItems="start"
                gap="1"
              >
                <Box
                  as="span"
                  display="inline-flex"
                  color="warning.fg"
                  paddingBlockStart="0.5"
                >
                  <WarningCircleIcon aria-hidden />
                </Box>
                <Box as="span" overflowWrap="anywhere">
                  {t(
                    "game.list.unknown-packages",
                    "Unknown packages: {{packages}}",
                    {
                      packages: unknownPackageIds.join(", "),
                      count: unknownPackageIds.length,
                      defaultValue_one: "Unknown package: {{packages}}",
                    },
                  )}
                </Box>
              </Box>
            )}
          </Box>
        }
      />
      {characterNames && (
        <VisuallyHidden>
          {t("game.list.characters", "Characters: {{names}}", {
            names: characterNames,
          })}
        </VisuallyHidden>
      )}
    </Card>
  );
}
