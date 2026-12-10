import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { Button } from "ui/components/Button";
import { Link } from "ui/components/Link";
import { Box, Flex, Grid } from "ui/primitives";

import { pathConfig } from "pages/pathConfig";

import { HomeSection } from "./HomeSection";
import { HomeSectionTitle } from "./HomeSectionTitle";
import { useStartPlaying } from "./useStartPlaying";

const TITLE_ID = "closing-cta-title";

/** The last ask on the page: the large Start Playing button, and the rules. */
export function ClosingCta() {
  const { t } = useTranslation();
  const start = useStartPlaying();
  return (
    <HomeSection titleId={TITLE_ID}>
      <Grid justifyItems="center" gap="5" textAlign="center">
        <HomeSectionTitle id={TITLE_ID}>
          {t("home.closing.title", "Iron Link Is Free")}
        </HomeSectionTitle>
        <Box
          as="p"
          css={{
            margin: 0,
            maxWidth: "56ch",
            fontSize: "md",
            lineHeight: "relaxed",
            color: "fg.muted",
            textWrap: "pretty",
          }}
        >
          {t(
            "home.closing.lede",
            "Make a character in a couple of minutes, and play on any device.",
          )}
        </Box>
        <Flex
          wrap="wrap"
          alignItems="center"
          justifyContent="center"
          columnGap="6"
          rowGap="3"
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
      </Grid>
    </HomeSection>
  );
}
