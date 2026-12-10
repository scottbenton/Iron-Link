import { AppNavBar } from "components/Layout/AppNavBar";
import { useAppColorMode } from "components/Layout/AppSettingsMenu/useAppColorMode";

import { useColorTokenTransition } from "ui/hooks/useColorTokenTransition";
import { Box } from "ui/primitives";

import { useDocumentTitle } from "hooks/useDocumentTitle";
import {
  PageCategory,
  useSendPageViewEvent,
} from "hooks/useSendPageViewEvents";

import { AuthStatus, useAuthStatus } from "stores/auth.store";

import { ClosingCta } from "./components/ClosingCta";
import { GamesSection } from "./components/GamesSection";
import { HomeFooter } from "./components/HomeFooter";
import { HomeHero } from "./components/HomeHero";
import { HowToPlaySection } from "./components/HowToPlaySection";

/**
 * The front door. Signed out, its hero carries the navigation and the tab
 * keeps the app's name alone. Signed in, the app's own navigation surrounds
 * it: the rail on a wide screen, the nav bar on a phone.
 */
export default function HomePage() {
  useSendPageViewEvent(PageCategory.Home);
  useDocumentTitle();

  const signedIn = useAuthStatus() === AuthStatus.Authenticated;

  // Turns light and dark over slowly, in step with the hero's sunrise.
  const { colorMode } = useAppColorMode();
  useColorTokenTransition(colorMode);

  return (
    <>
      {signedIn && <AppNavBar />}
      {/* The container (`home`) every part of the page measures. */}
      <Box
        css={{
          containerType: "inline-size",
          containerName: "home",
          flex: "1 1 auto",
          background: "bg.canvas",
          color: "fg.default",
          fontFamily: "body",
          overflowX: "clip",
        }}
      >
        <HomeHero topBar={!signedIn} />
        <HowToPlaySection />
        <GamesSection />
        <ClosingCta />
        <HomeFooter />
      </Box>
    </>
  );
}
