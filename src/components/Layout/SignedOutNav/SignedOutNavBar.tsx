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

export interface SignedOutNavBarProps {
  /**
   * Lies clear over what is behind it and scrolls away with the page, for
   * the home page's hero, which runs to the top of the screen. Otherwise
   * the bar is a solid strip that stays put while the page scrolls.
   * Everything in the bar is the same either way.
   */
  overlay?: boolean;
}

/**
 * What someone who is not signed in navigates with, on every page they can
 * open: the logo home, the Reference, Sign In, the light and dark switch
 * and the settings gear. Its strip spans the screen and its contents keep
 * to the column the Reference and the home page share, so they sit over the
 * page's own edges and stay put from one page to the next. The nav rail and
 * the phone's menu take over once they sign in.
 */
export function SignedOutNavBar(props: SignedOutNavBarProps) {
  const { overlay = false } = props;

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
      data-overlay={overlay || undefined}
      css={{
        position: "sticky",
        top: 0,
        zIndex: "sticky",
        flex: "none",
        paddingTop: "env(safe-area-inset-top, 0px)",
        background: "bg.surface",
        borderBottomWidth: "1px",
        borderBottomStyle: "solid",
        borderBottomColor: "border.default",
        // The rule stays, unseen, so the bar is the same height on a hero.
        "&[data-overlay]": {
          position: "relative",
          zIndex: "1",
          background: "transparent",
          borderBottomColor: "transparent",
        },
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
