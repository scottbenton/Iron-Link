import { Trans, useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { Link } from "ui/components/Link";
import { Box } from "ui/primitives";

import { pathConfig } from "pages/pathConfig";

import { CharacterStep } from "./CharacterStep";
import { HomeSection } from "./HomeSection";
import { HomeSectionTitle } from "./HomeSectionTitle";
import { HowToPlayStep } from "./HowToPlayStep";
import { OracleStep } from "./OracleStep";
import { PlayTogetherStep } from "./PlayTogetherStep";
import { VowStep } from "./VowStep";
import { SampleHexMap } from "./map/SampleHexMap";
import { useSampleSheet } from "./sample/useSampleSheet";

const TITLE_ID = "how-to-play-title";

/**
 * How to play, in five steps: a character, a vow, the oracle, the map and
 * the party. Each has a sentence or two and the component that does it,
 * working on the sample character.
 */
export function HowToPlaySection() {
  const { t } = useTranslation();
  const sheet = useSampleSheet();
  return (
    <HomeSection titleId={TITLE_ID}>
      <HomeSectionTitle id={TITLE_ID}>
        {t("home.how-to-play.title", "How to Play")}
      </HomeSectionTitle>
      {/*
        The steps are spaced by their own padding, not a gap, so the rail
        beside them runs unbroken from one to the next.
      */}
      <Box
        as="ol"
        css={{
          margin: 0,
          marginBlockStart: "clamp(32px, 5cqi, 56px)",
          padding: 0,
          listStyle: "none",
        }}
      >
        <HowToPlayStep
          title={t("home.how-to-play.character.title", "Create a Character")}
          body={t(
            "home.how-to-play.character.body",
            "Your character sheet syncs across all of your devices. Stats, meters, assets, and more are just a tap away.",
          )}
        >
          <CharacterStep sheet={sheet} />
        </HowToPlayStep>
        <HowToPlayStep
          title={t("home.how-to-play.vow.title", "Swear a Vow")}
          body={t(
            "home.how-to-play.vow.body",
            "Track your progress tracks and clocks. Mark progress, and roll to see if you succeed.",
          )}
        >
          <VowStep sheet={sheet} />
        </HowToPlayStep>
        <HowToPlayStep
          title={t("home.how-to-play.oracle.title", "Consult the Oracle")}
          body={
            <Trans
              i18nKey="home.how-to-play.oracle.body"
              defaults="Random tables can be rolled within the game to answer all your questions. <referenceLink>Browse them all in our reference guide</referenceLink>."
              components={{
                referenceLink: (
                  <Link
                    render={<LinkComponent href={pathConfig.reference} />}
                    underline="hover"
                  />
                ),
              }}
            />
          }
        >
          <OracleStep />
        </HowToPlayStep>
        <HowToPlayStep
          title={t("home.how-to-play.map.title", "Map Your World")}
          body={t(
            "home.how-to-play.map.body",
            "Bring an image, or paint terrain on a grid, drawing rivers and roads. Drop locations on the map to get a visual of your whole world.",
          )}
        >
          <SampleHexMap />
        </HowToPlayStep>
        <HowToPlayStep
          title={t("home.how-to-play.party.title", "Bring the Whole Party")}
          body={t(
            "home.how-to-play.party.body",
            "When playing with a group you can share notes, tracks, and more. Play guided or co-op games.",
          )}
        >
          <PlayTogetherStep characterName={sheet.name} />
        </HowToPlayStep>
      </Box>
    </HomeSection>
  );
}
