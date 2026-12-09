import { useTranslation } from "react-i18next";

import { SignedOutNavBar } from "components/Layout/SignedOutNav";
import { LinkComponent } from "components/LinkComponent";

import { Button } from "ui/components/Button";
import { Link } from "ui/components/Link";
import { Text } from "ui/components/Text";
import { DayNightScene } from "ui/layout";
import { Box, Flex, Stack } from "ui/primitives";

import { pathConfig } from "pages/pathConfig";

import { HomeContent } from "./HomeContent";
import { useStartPlaying } from "./useStartPlaying";

export interface HomeHeroProps {
  /**
   * Lays the signed-out navigation over the top of the scene. Someone
   * signed in has the app's own navigation around the page instead.
   */
  topBar: boolean;
}

/**
 * The opening: the landscape by night or by day, with the headline and the
 * ask over it.
 */
export function HomeHero(props: HomeHeroProps) {
  const { t } = useTranslation();
  const start = useStartPlaying();

  return (
    <Flex
      direction="column"
      css={{
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
        // Most of a desktop window; a phone keeps the sky and the pennant
        // in one screen without pushing the headline under the fold.
        minHeight: "max(600px, 92vh)",
        "@container home (max-width: 599.98px)": {
          minHeight: "min(92vh, 700px)",
        },
      }}
    >
      <DayNightScene />
      {props.topBar && <SignedOutNavBar overlay />}
      <Flex
        direction="column"
        justifyContent="center"
        css={{
          position: "relative",
          zIndex: 1,
          flex: "1",
          paddingBlockStart: "8",
          // Room below for the ridgelines and the pennant.
          paddingBlockEnd: "clamp(220px, 26cqi, 340px)",
          // A phone crops the scene to its height, so the pennant stands
          // taller there and would reach the buttons.
          "@container home (max-width: 599.98px)": {
            paddingBlockEnd: "290px",
          },
        }}
      >
        <HomeContent>
          <Stack gap="5">
            {/* The headline and the sentence under it share one measure. */}
            <Stack gap="5" maxWidth="34rem">
              <Text variant="hero">
                {t("home.hero.tagline", "Swear on Iron")}
              </Text>
              <Box
                as="p"
                css={{
                  margin: 0,
                  fontSize: "clamp(1rem, 0.9rem + 0.5cqi, 1.25rem)",
                  lineHeight: "relaxed",
                  color: "fg.muted",
                  textWrap: "pretty",
                }}
              >
                {t(
                  "home.hero.lede",
                  "A free app for playing Ironsworn, Starforged, and Sundered Isles. Play alone, or with friends at home or on the go.",
                )}
              </Box>
            </Stack>
            <Flex
              wrap="wrap"
              alignItems="center"
              columnGap="6"
              rowGap="4"
              marginBlockStart="2"
            >
              <Button
                variant="gradient"
                size="lg"
                nativeButton={false}
                render={<LinkComponent href={start.href} />}
              >
                {start.label}
              </Button>
              <Link
                render={<LinkComponent href={pathConfig.reference} />}
                color="default"
                underline="hover"
              >
                {t("home.browse-rules", "Browse the Rules")}
              </Link>
            </Flex>
          </Stack>
        </HomeContent>
      </Flex>
    </Flex>
  );
}
