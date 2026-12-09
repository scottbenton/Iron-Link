import { useTranslation } from "react-i18next";

import { useAppColorMode } from "components/Layout/AppSettingsMenu/useAppColorMode";
import { LinkComponent } from "components/LinkComponent";

import { Button } from "ui/components/Button";
import { ColorModeToggle, Logo } from "ui/layout";
import { Box, Flex, HStack } from "ui/primitives";

import { pathConfig } from "pages/pathConfig";

import { AuthStatus, useAuthStatus } from "stores/auth.store";

import { HomeContent } from "./HomeContent";

/**
 * The home page's own top bar, in place of the app's rail and phone bar:
 * the logo, the Reference, the way in (Sign In, or Games for someone
 * already signed in) and the light and dark switch. It lies over the hero,
 * which runs to the top of the page.
 */
export function HomeTopBar() {
  const { t } = useTranslation();
  const signedIn = useAuthStatus() === AuthStatus.Authenticated;
  const { colorMode, setColorMode } = useAppColorMode();

  return (
    <Box as="header" position="relative" zIndex="1">
      <HomeContent>
        <Flex
          alignItems="center"
          justifyContent="space-between"
          gap="4"
          minHeight="56px"
        >
          <Logo size={28} wordmark />
          <HStack as="nav" aria-label={t("home.nav.label", "Site")} gap="1">
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<LinkComponent href={pathConfig.reference} />}
            >
              {t("reference.nav-title", "Reference")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={
                <LinkComponent
                  href={signedIn ? pathConfig.gameSelect : pathConfig.auth}
                />
              }
            >
              {signedIn
                ? t("datasworn.games", "Games")
                : t("home.nav.sign-in", "Sign In")}
            </Button>
            <ColorModeToggle
              tooltipSide="bottom"
              colorMode={colorMode}
              onColorModeChange={setColorMode}
            />
          </HStack>
        </Flex>
      </HomeContent>
    </Box>
  );
}
