import { Trans, useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { Link } from "ui/components/Link";
import { Text } from "ui/components/Text";
import { Logo } from "ui/layout";
import { Box, Flex, Grid, Stack } from "ui/primitives";

import { pathConfig } from "pages/pathConfig";

import { AuthStatus, useAuthStatus } from "stores/auth.store";

import { HomeContent } from "./HomeContent";

const GITHUB_URL = "https://github.com/scottbenton/Iron-Link";
const IRONSWORN_URL = "https://www.ironswornrpg.com";
const LICENSE_URL = "https://creativecommons.org/licenses/by-nc-sa/4.0/";

/**
 * The foot of the page: the links that don't earn a section of their own,
 * and the license the games are used under.
 */
export function HomeFooter() {
  const { t } = useTranslation();
  const signedIn = useAuthStatus() === AuthStatus.Authenticated;

  return (
    <Box
      as="footer"
      css={{
        paddingBlock: "10",
        borderTopWidth: "1px",
        borderTopStyle: "solid",
        borderTopColor: "border.subtle",
      }}
    >
      <HomeContent>
        {/*
          The logo and links beside the legal text where there is room,
          above it where there is not.
        */}
        <Grid
          css={{
            gap: "8",
            "@container home (min-width: 760px)": {
              gridTemplateColumns: "minmax(0, 1fr) minmax(0, 2fr)",
              columnGap: "16",
            },
          }}
        >
          <Stack gap="4" alignItems="flex-start">
            <Logo size={24} wordmark />
            <Flex
              as="ul"
              wrap="wrap"
              columnGap="5"
              rowGap="2"
              css={{ margin: 0, padding: 0, listStyle: "none", fontSize: "sm" }}
            >
              <li>
                <Link
                  render={<LinkComponent href={pathConfig.reference} />}
                  color="muted"
                  underline="hover"
                >
                  {t("reference.nav-title", "Reference")}
                </Link>
              </li>
              <li>
                <Link
                  render={
                    <LinkComponent
                      href={signedIn ? pathConfig.gameSelect : pathConfig.auth}
                    />
                  }
                  color="muted"
                  underline="hover"
                >
                  {signedIn
                    ? t("datasworn.games", "Games")
                    : t("nav.signed-out.sign-in", "Sign In")}
                </Link>
              </li>
              <li>
                <Link
                  render={<LinkComponent href={pathConfig.privacy} />}
                  color="muted"
                  underline="hover"
                >
                  {t("home.footer.privacy", "Privacy Policy")}
                </Link>
              </li>
              <li>
                <Link
                  href={GITHUB_URL}
                  color="muted"
                  underline="hover"
                  external
                >
                  {t("home.footer.source", "Source on GitHub")}
                </Link>
              </li>
            </Flex>
          </Stack>
          <Stack gap="2" maxWidth="72ch">
            <Text variant="caption" as="p" color="muted">
              <Trans
                i18nKey="home.footer.open-source"
                defaults="Iron Link is free and <githubLink>open source</githubLink>."
                components={{
                  githubLink: (
                    <Link href={GITHUB_URL} color="inherit" external />
                  ),
                }}
              />
            </Text>
            <Text variant="caption" as="p" color="muted">
              <Trans
                i18nKey="home.footer.licensing"
                defaults="This work is based on <ironswornLink>Ironsworn and Ironsworn: Starforged</ironswornLink>, created by Shawn Tomkin, and licensed for our use under the <licenseLink>Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International license</licenseLink>."
                components={{
                  ironswornLink: (
                    <Link href={IRONSWORN_URL} color="inherit" external />
                  ),
                  licenseLink: (
                    <Link href={LICENSE_URL} color="inherit" external />
                  ),
                }}
              />
            </Text>
            <Text variant="caption" as="p" color="muted">
              {t(
                "home.footer.thanks",
                "Thank you to Shawn Tomkin for the permissive licensing, and to the Datasworn project for the structured rules data this app is built on.",
              )}
            </Text>
          </Stack>
        </Grid>
      </HomeContent>
    </Box>
  );
}
