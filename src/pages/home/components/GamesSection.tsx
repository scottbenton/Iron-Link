import { useTranslation } from "react-i18next";

import { Grid } from "ui/primitives";

import { GameCard } from "./GameCard";
import { HomeSection } from "./HomeSection";
import { HomeSectionTitle } from "./HomeSectionTitle";
import { useHomeGames } from "./useHomeGames";

const TITLE_ID = "games-title";

/**
 * The games Iron Link plays: the three it is built around, each ringed in
 * a colour scheme of its own, and a plain fourth card for the expansions
 * and the rest.
 */
export function GamesSection() {
  const { t } = useTranslation();
  const games = useHomeGames();
  return (
    <HomeSection titleId={TITLE_ID}>
      <HomeSectionTitle id={TITLE_ID}>
        {t("home.games.title", "All Your Favorite Games")}
      </HomeSectionTitle>
      {/*
        One to a row on a phone, where a card is only words and reads best
        at full width; two by two on a tablet, four across on a wide page.
      */}
      <Grid
        as="ul"
        css={{
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: "3",
          margin: 0,
          marginBlockStart: "8",
          padding: 0,
          listStyle: "none",
          "@container home (min-width: 560px)": {
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: "4",
          },
          "@container home (min-width: 920px)": {
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          },
        }}
      >
        {games.map((game) => (
          <GameCard key={game.name} {...game} />
        ))}
      </Grid>
    </HomeSection>
  );
}
