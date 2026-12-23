import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";

import { LinkComponent } from "components/LinkComponent";

import { Button } from "ui/components/Button";
import { ColorModeToggle, Logo } from "ui/layout";
import { Box, Flex, HStack } from "ui/primitives";
import { focusRing } from "ui/styles/focus";

import { pathConfig } from "pages/pathConfig";
import { referencePageMaxWidth } from "pages/reference/data/referenceLayout";

import { useIsBreakpoint } from "hooks/useIsBreakpoint";

import { AppSettingsMenu } from "../AppSettingsMenu";
import { useAppColorMode } from "../AppSettingsMenu/useAppColorMode";

/**
 * What someone who is not signed in navigates with, on every page they can
 * open: the logo home, the Reference, Sign In, the light and dark switch
 * and the settings gear. It has no background of its own and scrolls away
 * with the page, so it lies as well over the home page's hero as on a plain
 * page. Its contents keep to the column the Reference and the home page
 * share, so they sit over the page's own edges and stay put from one page
 * to the next. The nav rail and the phone's menu take over once they sign
 * in.
 */
export function SignedOutNavBar() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { colorMode, setColorMode } = useAppColorMode();
  // A phone has no room for the name beside the mark, and its settings menu
  // carries Dark Mode, as it does for someone signed in.
  const isPhone = useIsBreakpoint("smaller-than", "sm");
  const appName = t("iron-link.title", "Iron Link");

  return (
    <Box
      as="header"
      css={{
        // Above a hero's scene, which fills the box the bar sits in.
        position: "relative",
        zIndex: "1",
        flex: "none",
        paddingTop: "env(safe-area-inset-top, 0px)",
      }}
    >
      {/* The page's own column, so the logo and the controls line up with
          what is under them. */}
      <Flex
        alignItems="center"
        justifyContent="space-between"
        gap="4"
        minHeight="56px"
        width="100%"
        maxWidth={referencePageMaxWidth}
        marginInline="auto"
        paddingInline="4"
      >
        <Box
          css={{
            display: "inline-flex",
            "& > a": {
              display: "inline-flex",
              borderRadius: "md",
              color: "fg.default",
              textDecoration: "none",
              outline: "none",
              _focusVisible: focusRing.outset,
            },
          }}
        >
          <LinkComponent
            href={pathConfig.home}
            aria-current={pathname === pathConfig.home ? "page" : undefined}
          >
            <Logo
              size={28}
              wordmark={!isPhone}
              wordmarkLabel={appName}
              label={appName}
            />
          </LinkComponent>
        </Box>
        <HStack as="nav" aria-label={t("nav.signed-out.label", "Site")} gap="1">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={
              <LinkComponent
                href={pathConfig.reference}
                aria-current={
                  pathname.startsWith(pathConfig.reference) ? "page" : undefined
                }
              />
            }
          >
            {t("reference.nav-title", "Reference")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={
              <LinkComponent
                href={pathConfig.auth}
                aria-current={pathname === pathConfig.auth ? "page" : undefined}
              />
            }
          >
            {t("nav.signed-out.sign-in", "Sign In")}
          </Button>
          {/* The narrowest phones have no room for the switch, so there it
              goes and the gear's Dark Mode item, which every phone gets,
              stands in. */}
          <Box
            css={{
              display: "inline-flex",
              "@container shell (max-width: 359px)": { display: "none" },
            }}
          >
            <ColorModeToggle
              tooltipSide="bottom"
              colorMode={colorMode}
              onColorModeChange={setColorMode}
            />
          </Box>
          <AppSettingsMenu hideColorMode={!isPhone} tooltipSide="bottom" />
        </HStack>
      </Flex>
    </Box>
  );
}
