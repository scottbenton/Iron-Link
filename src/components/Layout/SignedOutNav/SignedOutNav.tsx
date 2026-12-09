import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";

import { LinkComponent } from "components/LinkComponent";

import { Button } from "ui/components/Button";
import { ColorModeToggle, Logo } from "ui/layout";
import { Box, Flex, HStack } from "ui/primitives";
import { focusRing } from "ui/styles/focus";

import { pathConfig } from "pages/pathConfig";

import { useIsBreakpoint } from "hooks/useIsBreakpoint";

import { AppSettingsMenu } from "../AppSettingsMenu";
import { useAppColorMode } from "../AppSettingsMenu/useAppColorMode";

export interface SignedOutNavProps {
  /**
   * How much Sign In stands out: outlined on a plain bar, quiet over the
   * home page's hero, where Start Playing is the ask.
   */
  signInVariant?: "outline" | "ghost";
}

/**
 * What someone who is not signed in navigates with, on every page they can
 * open: the logo home, the Reference, Sign In, the light and dark switch
 * and the settings gear, in one row. The nav rail and the phone's menu take
 * over once they sign in.
 */
export function SignedOutNav(props: SignedOutNavProps) {
  const { signInVariant = "outline" } = props;

  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { colorMode, setColorMode } = useAppColorMode();
  // A phone has no room for the name beside the mark.
  const isPhone = useIsBreakpoint("smaller-than", "sm");
  const appName = t("iron-link.title", "Iron Link");

  return (
    <Flex
      alignItems="center"
      justifyContent="space-between"
      gap="4"
      minHeight="56px"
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
          variant={signInVariant}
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
        <ColorModeToggle
          tooltipSide="bottom"
          colorMode={colorMode}
          onColorModeChange={setColorMode}
        />
        <AppSettingsMenu hideColorMode tooltipSide="bottom" />
      </HStack>
    </Flex>
  );
}
